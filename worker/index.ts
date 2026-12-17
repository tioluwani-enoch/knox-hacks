/**
 * Worker entry: serves static assets, plus one API route.
 *
 * `/api/notify` is the only server-side surface. Routing to it is opt-in via
 * `assets.run_worker_first: ["/api/*"]` in wrangler.jsonc, so ordinary page
 * requests never touch this code.
 *
 * Contract (mirrors Cloudflare's canonical Turnstile siteverify flow):
 * browser -> this handler -> challenges.cloudflare.com/turnstile/v0/siteverify
 * -> D1. The token is single-use, so the frontend resets the widget after every
 * attempt.
 */

import { sendConfirmation } from "./email";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  TURNSTILE_SITE_KEY: string;
  TURNSTILE_HOSTNAMES: string;
  TURNSTILE_SECRET: string;
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  DISCORD_WEBHOOK_URL?: string;
  WEBHOOK_SECRET?: string;
}

/** Only the part of ExecutionContext this Worker uses. */
interface Context {
  waitUntil(promise: Promise<unknown>): void;
}

const NOTIFY_PATH = "/api/notify";
const DISCORD_HOOK_PATH = "/api/hook/discord";
/** Must match `data-action` / `action` on the frontend widget. */
const TURNSTILE_ACTION = "notify";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_EMAIL_LENGTH = 254;
/** Signups allowed per IP hash per hour. */
const RATE_LIMIT_MAX = 5;
const SOURCE_MAX_LENGTH = 64;
/**
 * Turnstile's public test secret. It always passes and returns no `action`,
 * which is what lets `wrangler dev` exercise the D1 path end to end. Deploying
 * with this value would mean no bot protection at all.
 */
const TURNSTILE_TEST_SECRET = "1x0000000000000000000000000000000AA";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      // Never cache a write response.
      "cache-control": "no-store",
    },
  });
}

/** Rate limiting needs a stable key that isn't the raw IP. */
async function hashIp(ip: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(ip),
  );
  return [...new Uint8Array(digest).slice(0, 12)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

interface SiteverifyResult {
  success: boolean;
  action?: string;
  hostname?: string;
}

async function verifyTurnstile(
  token: string,
  secret: string,
  ip: string | null,
): Promise<SiteverifyResult | null> {
  const form = new URLSearchParams({ secret, response: token });
  if (ip) form.set("remoteip", ip);

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: form,
        signal: AbortSignal.timeout(10_000),
      },
    );
    if (!response.ok) return null;
    return (await response.json()) as SiteverifyResult;
  } catch {
    // Network failure, timeout or malformed body: treat as a failed challenge.
    return null;
  }
}

function expectedHostnames(env: Env): Set<string> {
  return new Set(
    (env.TURNSTILE_HOSTNAMES ?? "")
      .split(",")
      .map((hostname) => hostname.trim().toLowerCase())
      .filter(Boolean),
  );
}

/**
 * Relay for Cloudflare's webhook payload: the Workers Issues automation posts
 * `{ text, ... }` here, but Discord only accepts `{ content }`. Authentication
 * is the shared secret Cloudflare sends in the `cf-webhook-auth` header (the
 * "Webhook secret" field on the destination).
 */
async function handleDiscordHook(
  request: Request,
  env: Env,
): Promise<Response> {
  if (request.method !== "POST") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { allow: "POST" },
    });
  }

  const expected = env.WEBHOOK_SECRET ?? "";
  const given = request.headers.get("cf-webhook-auth") ?? "";
  if (!expected || given !== expected) {
    return json({ error: "forbidden" }, 403);
  }

  const target = env.DISCORD_WEBHOOK_URL ?? "";
  if (!target) {
    console.error(new Error("DISCORD_WEBHOOK_URL is not set; dropping alert"));
    return json({ error: "not-configured" }, 500);
  }

  const raw = await request.text();
  let message = raw;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const text = parsed.text ?? parsed.title ?? parsed.summary ?? parsed.message;
    if (typeof text === "string" && text.trim()) message = text;
  } catch {
    // Not JSON: forward the raw body.
  }
  if (!message.trim()) message = "Cloudflare alert (empty payload)";

  try {
    const response = await fetch(target, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        content: message.slice(0, 1900),
        allowed_mentions: { parse: [] },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error(new Error(`discord webhook rejected: ${response.status}`));
      return json({ error: "relay-failed" }, 502);
    }
    return json({ ok: true });
  } catch (error) {
    console.error(error);
    return json({ error: "relay-failed" }, 502);
  }
}

async function handleNotify(
  request: Request,
  env: Env,
  ctx: Context | undefined,
): Promise<Response> {
  if (request.method !== "POST") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { allow: "POST" },
    });
  }

  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "invalid-payload" }, 400);
  }

  // Honeypot: bots fill fields that are invisible to people. Answer normally so
  // the response doesn't tell them what tripped.
  if (typeof payload.company === "string" && payload.company.trim() !== "") {
    return json({ ok: true });
  }

  const email =
    typeof payload.email === "string"
      ? payload.email.trim().toLowerCase()
      : "";

  if (!EMAIL_PATTERN.test(email) || email.length > MAX_EMAIL_LENGTH) {
    return json({ error: "invalid-email" }, 400);
  }

  const hostnames = expectedHostnames(env);
  const token = typeof payload.token === "string" ? payload.token : "";
  const secret = env.TURNSTILE_SECRET ?? "";

  if (
    token.length === 0 ||
    token.length > 2048 ||
    !secret ||
    hostnames.size === 0
  ) {
    return json({ error: "verification-failed" }, 403);
  }

  const ip = request.headers.get("cf-connecting-ip");
  const verification = await verifyTurnstile(token, secret, ip);

  if (!verification?.success) {
    return json({ error: "verification-failed" }, 403);
  }

  // The test secret never reports an action or a real hostname, so local runs
  // skip those two comparisons only. A production secret always goes through
  // the full check below.
  if (secret !== TURNSTILE_TEST_SECRET) {
    if (
      verification.action !== TURNSTILE_ACTION ||
      !verification.hostname ||
      !hostnames.has(verification.hostname.toLowerCase())
    ) {
      return json({ error: "verification-failed" }, 403);
    }
  }

  const source =
    typeof payload.source === "string"
      ? payload.source.slice(0, SOURCE_MAX_LENGTH)
      : "web";

  const ipHash = ip ? await hashIp(ip) : null;

  if (ipHash) {
    const { results } = await env.DB.prepare(
      "SELECT COUNT(*) AS recent FROM subscribers WHERE ip_hash = ? AND created_at > datetime('now', '-1 hour')",
    )
      .bind(ipHash)
      .all<{ recent: number }>();

    if ((results?.[0]?.recent ?? 0) >= RATE_LIMIT_MAX) {
      return json({ error: "rate-limited" }, 429);
    }
  }

  let inserted = false;

  try {
    // Re-subscribing is not an error: answer the same way either way so the
    // endpoint can't be used to test whether an address is already on the list.
    const result = await env.DB.prepare(
      "INSERT OR IGNORE INTO subscribers (email, source, ip_hash) VALUES (?, ?, ?)",
    )
      .bind(email, source, ipHash)
      .run();
    inserted = (result.meta.changes ?? 0) > 0;
  } catch (error) {
    console.error("notify insert failed", error);
    return json({ error: "server-error" }, 500);
  }

  // One confirmation per new address. Re-subscribing stays silent so the same
  // address can't be used to generate mail. The send runs after the response so
  // a slow or failing provider never turns a save into an error.
  if (inserted) {
    const sending = sendConfirmation(env, email);
    if (ctx) ctx.waitUntil(sending);
    else await sending;
  }

  return json({ ok: true });
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: Context,
  ): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === NOTIFY_PATH) return handleNotify(request, env, ctx);
    if (pathname === DISCORD_HOOK_PATH) return handleDiscordHook(request, env);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
