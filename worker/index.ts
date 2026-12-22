/**
 * Worker entry: serves static assets, plus the API routes.
 *
 * `/api/notify` saves notify-list signups and `/api/register` saves event
 * registrations. Routing to them is opt-in via `assets.run_worker_first` in
 * wrangler.jsonc, so ordinary page requests never touch this code.
 *
 * Both forms follow Cloudflare's canonical Turnstile siteverify flow:
 * browser -> this handler -> challenges.cloudflare.com/turnstile/v0/siteverify
 * -> D1. The token is single-use, so the frontend resets the widget after every
 * attempt.
 *
 * Registrations also get copied into a Google Sheet (see
 * docs/05-registration-platform-recommendation.md). D1 is the master copy: a
 * row is saved there first, and a scheduled job retries any row that has not
 * reached the Sheet yet.
 */

import { sendConfirmation, sendRegistrationConfirmation } from "./email";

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
  SHEET_WEBHOOK_URL?: string;
  SHEET_SYNC_SECRET?: string;
}

/** Only the part of ExecutionContext this Worker uses. */
interface Context {
  waitUntil(promise: Promise<unknown>): void;
}

const NOTIFY_PATH = "/api/notify";
const REGISTER_PATH = "/api/register";
const DISCORD_HOOK_PATH = "/api/hook/discord";
/** Must match `action` on each frontend Turnstile widget. */
const NOTIFY_ACTION = "notify";
const REGISTER_ACTION = "register";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_EMAIL_LENGTH = 254;
/** Signups allowed per IP hash per hour. */
const NOTIFY_RATE_LIMIT_MAX = 5;
const REGISTER_RATE_LIMIT_MAX = 10;
const SOURCE_MAX_LENGTH = 64;
/**
 * Turnstile's public test secret. It always passes and returns no `action`,
 * which is what lets `wrangler dev` exercise the D1 path end to end. Deploying
 * with this value would mean no bot protection at all.
 */
const TURNSTILE_TEST_SECRET = "1x0000000000000000000000000000000AA";

const STUDY_LEVELS = new Set([
  "first-year",
  "second-year",
  "third-year",
  "fourth-year",
  "graduate",
  "other",
]);
const FIRST_HACKATHON = new Set(["yes", "no", "not-sure"]);
const EXPERIENCE_LEVELS = new Set(["none", "some", "confident"]);
const TEAM_HELP = new Set(["yes", "no"]);
const GRAD_YEARS = new Set([
  "2026",
  "2027",
  "2028",
  "2029",
  "2030",
  "2031 or later",
]);
const TRACK_IDS = new Set([
  "agtech",
  "sustainability",
  "health",
  "education",
  "fintech",
  "gaming",
]);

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
 * Shared Turnstile check for both forms. The test secret never reports an
 * action or a real hostname, so local runs skip those two comparisons only. A
 * production secret always goes through the full check.
 */
async function challengeIsValid(
  env: Env,
  payload: Record<string, unknown>,
  expectedAction: string,
  ip: string | null,
): Promise<boolean> {
  const hostnames = expectedHostnames(env);
  const token = typeof payload.token === "string" ? payload.token : "";
  const secret = env.TURNSTILE_SECRET ?? "";

  if (token.length === 0 || token.length > 2048 || !secret || hostnames.size === 0) {
    return false;
  }

  const verification = await verifyTurnstile(token, secret, ip);
  if (!verification?.success) return false;

  if (secret !== TURNSTILE_TEST_SECRET) {
    if (
      verification.action !== expectedAction ||
      !verification.hostname ||
      !hostnames.has(verification.hostname.toLowerCase())
    ) {
      return false;
    }
  }
  return true;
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

  const ip = request.headers.get("cf-connecting-ip");
  if (!(await challengeIsValid(env, payload, NOTIFY_ACTION, ip))) {
    return json({ error: "verification-failed" }, 403);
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

    if ((results?.[0]?.recent ?? 0) >= NOTIFY_RATE_LIMIT_MAX) {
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

interface RegisterRow {
  email: string;
  first_name: string;
  last_name: string;
  school: string;
  study_level: string;
  major: string | null;
  grad_year: string | null;
  first_hackathon: string | null;
  experience: string | null;
  tracks: string | null;
  team_help: string | null;
  accessibility: string | null;
  conduct_agreed: number;
  privacy_agreed: number;
  photo_consent: number;
  source: string;
}

interface Registrant extends RegisterRow {
  id: number;
  created_at: string;
  sheet_synced_at: string | null;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function parseTracks(value: unknown): string[] | null {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) return null;
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== "string" || !TRACK_IDS.has(item)) return null;
    seen.add(item);
  }
  return [...seen];
}

/** Returns the validated row, or null when any field is wrong. */
function parseRegistration(payload: Record<string, unknown>): RegisterRow | null {
  const email = text(payload.email).toLowerCase();
  const firstName = text(payload.first_name);
  const lastName = text(payload.last_name);
  const school = text(payload.school);
  const studyLevel = text(payload.study_level);
  const major = text(payload.major);
  const accessibility = text(payload.accessibility);

  if (!EMAIL_PATTERN.test(email) || email.length > MAX_EMAIL_LENGTH) return null;
  if (firstName.length < 1 || firstName.length > 80) return null;
  if (lastName.length < 1 || lastName.length > 80) return null;
  if (school.length < 1 || school.length > 120) return null;
  if (!STUDY_LEVELS.has(studyLevel)) return null;
  if (major.length > 120) return null;
  if (accessibility.length > 1000) return null;

  // Optional selects: empty is fine, anything else must be a known value.
  const gradYearRaw = text(payload.grad_year);
  if (gradYearRaw && !GRAD_YEARS.has(gradYearRaw)) return null;
  const firstHackathonRaw = text(payload.first_hackathon);
  if (firstHackathonRaw && !FIRST_HACKATHON.has(firstHackathonRaw)) return null;
  const experienceRaw = text(payload.experience);
  if (experienceRaw && !EXPERIENCE_LEVELS.has(experienceRaw)) return null;
  const teamHelpRaw = text(payload.team_help);
  if (teamHelpRaw && !TEAM_HELP.has(teamHelpRaw)) return null;

  const chosenTracks = parseTracks(payload.tracks);
  if (chosenTracks === null) return null;

  // Required agreements must be explicit `true`, never a truthy string.
  if (payload.conduct_agreed !== true || payload.privacy_agreed !== true) {
    return null;
  }

  return {
    email,
    first_name: firstName,
    last_name: lastName,
    school,
    study_level: studyLevel,
    major: major || null,
    grad_year: gradYearRaw || null,
    first_hackathon: firstHackathonRaw || null,
    experience: experienceRaw || null,
    tracks: chosenTracks.length > 0 ? JSON.stringify(chosenTracks) : null,
    team_help: teamHelpRaw || null,
    accessibility: accessibility || null,
    conduct_agreed: 1,
    privacy_agreed: 1,
    photo_consent: payload.photo_consent === true ? 1 : 0,
    source:
      typeof payload.source === "string" && payload.source.trim()
        ? payload.source.trim().slice(0, SOURCE_MAX_LENGTH)
        : "register",
  };
}

/** Shape sent to the Google Sheet webhook; organizer columns are not included. */
function sheetRecord(row: Registrant): Record<string, unknown> {
  let trackList: string[] = [];
  try {
    const parsed: unknown = JSON.parse(row.tracks ?? "[]");
    if (Array.isArray(parsed)) trackList = parsed.filter((item) => typeof item === "string");
  } catch {
    // Keep an empty list; the raw value stays in D1.
  }

  return {
    id: row.id,
    submitted_at: row.created_at,
    first_name: row.first_name,
    last_name: row.last_name,
    email: row.email,
    school: row.school,
    study_level: row.study_level,
    major: row.major ?? "",
    grad_year: row.grad_year ?? "",
    first_hackathon: row.first_hackathon ?? "",
    experience: row.experience ?? "",
    tracks: trackList.join(", "),
    team_help: row.team_help ?? "",
    accessibility: row.accessibility ?? "",
    photo_consent: row.photo_consent ? "yes" : "no",
  };
}

/**
 * POSTs one row to the Apps Script web app. Returns false (never throws) when
 * the webhook is not configured or Google does not answer `{ ok: true }`.
 */
async function pushToSheet(
  env: Env,
  record: Record<string, unknown>,
): Promise<boolean> {
  const url = env.SHEET_WEBHOOK_URL ?? "";
  const secret = env.SHEET_SYNC_SECRET ?? "";
  if (!url || !secret) return false;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret, record }),
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      console.warn("sheet webhook HTTP", response.status);
      return false;
    }
    const body = (await response.json()) as { ok?: boolean };
    return body?.ok === true;
  } catch (error) {
    // Sheet sync is retried by the scheduled job, so this is a warning only.
    console.warn("sheet sync failed", error);
    return false;
  }
}

async function syncRegistrant(env: Env, id: number): Promise<boolean> {
  try {
    const row = await env.DB.prepare(
      "SELECT id, email, first_name, last_name, school, study_level, major, grad_year, first_hackathon, experience, tracks, team_help, accessibility, conduct_agreed, privacy_agreed, photo_consent, source, created_at, sheet_synced_at FROM registrants WHERE id = ?",
    )
      .bind(id)
      .first<Registrant>();

    if (!row || row.sheet_synced_at) return true;
    if (!env.SHEET_WEBHOOK_URL || !env.SHEET_SYNC_SECRET) return false;

    const pushed = await pushToSheet(env, sheetRecord(row));
    if (!pushed) return false;

    await env.DB.prepare(
      "UPDATE registrants SET sheet_synced_at = datetime('now') WHERE id = ?",
    )
      .bind(id)
      .run();
    return true;
  } catch (error) {
    console.warn("sheet sync lookup failed", error);
    return false;
  }
}

/** Retry rows that did not reach the Google Sheet yet. */
async function syncPending(env: Env): Promise<void> {
  if (!env.SHEET_WEBHOOK_URL || !env.SHEET_SYNC_SECRET) return;

  try {
    const { results } = await env.DB.prepare(
      "SELECT id FROM registrants WHERE sheet_synced_at IS NULL ORDER BY id LIMIT 50",
    ).all<{ id: number }>();

    for (const row of results ?? []) {
      const ok = await syncRegistrant(env, row.id);
      // If Google is down, stop this run and try again at the next tick.
      if (!ok) break;
    }
  } catch (error) {
    console.error("sheet sync job failed", error);
  }
}

async function handleRegister(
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

  // Honeypot: answer normally so bots cannot tell what tripped.
  if (typeof payload.company === "string" && payload.company.trim() !== "") {
    return json({ ok: true });
  }

  const ip = request.headers.get("cf-connecting-ip");
  if (!(await challengeIsValid(env, payload, REGISTER_ACTION, ip))) {
    return json({ error: "verification-failed" }, 403);
  }

  const row = parseRegistration(payload);
  if (!row) {
    return json({ error: "invalid-payload" }, 400);
  }

  const ipHash = ip ? await hashIp(ip) : null;

  if (ipHash) {
    const { results } = await env.DB.prepare(
      "SELECT COUNT(*) AS recent FROM registrants WHERE ip_hash = ? AND created_at > datetime('now', '-1 hour')",
    )
      .bind(ipHash)
      .all<{ recent: number }>();

    if ((results?.[0]?.recent ?? 0) >= REGISTER_RATE_LIMIT_MAX) {
      return json({ error: "rate-limited" }, 429);
    }
  }

  let id: number;
  let created = false;

  try {
    const existing = await env.DB.prepare(
      "SELECT id FROM registrants WHERE email = ?",
    )
      .bind(row.email)
      .first<{ id: number }>();

    if (existing) {
      // Same email again: update the answers, keep the row id, and mark the
      // Sheet copy for refresh. A withdrawn registration becomes active again.
      await env.DB.prepare(
        `UPDATE registrants SET
           first_name = ?, last_name = ?, school = ?, study_level = ?,
           major = ?, grad_year = ?, first_hackathon = ?, experience = ?,
           tracks = ?, team_help = ?, accessibility = ?,
           conduct_agreed = ?, privacy_agreed = ?, photo_consent = ?,
           source = ?, ip_hash = COALESCE(?, ip_hash),
           status = CASE WHEN status = 'withdrawn' THEN 'submitted' ELSE status END,
           updated_at = datetime('now'), sheet_synced_at = NULL
         WHERE id = ?`,
      )
        .bind(
          row.first_name,
          row.last_name,
          row.school,
          row.study_level,
          row.major,
          row.grad_year,
          row.first_hackathon,
          row.experience,
          row.tracks,
          row.team_help,
          row.accessibility,
          row.conduct_agreed,
          row.privacy_agreed,
          row.photo_consent,
          row.source,
          ipHash,
          existing.id,
        )
        .run();
      id = existing.id;
    } else {
      const result = await env.DB.prepare(
        `INSERT INTO registrants (
           email, first_name, last_name, school, study_level, major, grad_year,
           first_hackathon, experience, tracks, team_help, accessibility,
           conduct_agreed, privacy_agreed, photo_consent, source, ip_hash
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          row.email,
          row.first_name,
          row.last_name,
          row.school,
          row.study_level,
          row.major,
          row.grad_year,
          row.first_hackathon,
          row.experience,
          row.tracks,
          row.team_help,
          row.accessibility,
          row.conduct_agreed,
          row.privacy_agreed,
          row.photo_consent,
          row.source,
          ipHash,
        )
        .run();
      id = Number(result.meta.last_row_id);
      created = true;
    }
  } catch (error) {
    console.error("registration save failed", error);
    return json({ error: "server-error" }, 500);
  }

  // Confirmation email only on a new registration; a correction stays silent so
  // the same address can't be used to generate mail. The Sheet copy is pushed
  // for both cases. Both run after the response so a slow provider never turns
  // a saved registration into an error.
  const followUp = (async () => {
    if (created) {
      await sendRegistrationConfirmation(env, row.email, row.first_name);
    }
    await syncRegistrant(env, id);
  })();

  if (ctx) ctx.waitUntil(followUp);
  else await followUp;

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
    if (pathname === REGISTER_PATH) return handleRegister(request, env, ctx);
    if (pathname === DISCORD_HOOK_PATH) return handleDiscordHook(request, env);
    return env.ASSETS.fetch(request);
  },
  async scheduled(
    _controller: ScheduledController,
    env: Env,
    ctx: Context,
  ): Promise<void> {
    ctx.waitUntil(syncPending(env));
  },
} satisfies ExportedHandler<Env>;
