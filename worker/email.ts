/**
 * Emails sent through Resend's REST API with a plain `fetch` call, so the
 * Worker keeps no SDK dependency.
 *
 * Two messages:
 *   - notify-list confirmation ("you're on the list")
 *   - registration confirmation ("you're registered")
 *
 * Sending is best effort — a signup that reaches D1 must not fail because the
 * mail provider hiccuped, so failures are logged, not returned.
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const REPLY_TO = "knoxhacks@knox.edu";
const FALLBACK_FROM = "KnoxHacks <noreply@knoxhacks.com>";
const SITE_URL = "https://knoxhacks.com";
const PRIVACY_URL = `${SITE_URL}/privacy`;

export interface EmailEnv {
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
}

export interface EmailCopy {
  subject: string;
  html: string;
  text: string;
}

const parchment = "#f6f1e6";
const ink = "#15130f";
const purple = "#4F3276";
const sand = "#5c5648";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface LayoutInput {
  subject: string;
  heading: string;
  paragraphs: string[];
  nextHeading: string;
  nextBody: string;
  footer: string;
}

function renderText(input: LayoutInput): string {
  return [
    input.heading,
    "",
    ...input.paragraphs.flatMap((paragraph) => [paragraph, ""]),
    "When: April 2027 — exact dates to be announced.",
    "Where: Knox College, Galesburg, IL.",
    "",
    input.nextHeading,
    input.nextBody,
    "",
    "Questions before then? Reply to this email or write to",
    "knoxhacks@knox.edu — the organizers read that inbox.",
    "",
    "Instagram: @knox.hacks",
    `Site: ${SITE_URL}`,
    "",
    input.footer,
  ].join("\n");
}

function renderHtml(input: LayoutInput): string {
  const paragraphs = input.paragraphs
    .map(
      (paragraph) =>
        `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${sand};">\n          ${paragraph}\n        </p>`,
    )
    .join("\n        ");

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px 12px;background:${parchment};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:${ink};">
    <div style="max-width:560px;margin:0 auto;background:#fffdf8;border:1px solid #e4dcc9;border-radius:16px;overflow:hidden;">
      <div style="background:${purple};padding:22px 28px;">
        <p style="margin:0;font-size:13px;letter-spacing:0.16em;text-transform:uppercase;color:#e9ddf7;">KnoxHacks 2027</p>
      </div>
      <div style="padding:28px;">
        <h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;color:${ink};">${escapeHtml(input.heading)}</h1>
        ${paragraphs}

        <div style="margin:20px 0;padding:16px 18px;background:${parchment};border-radius:12px;">
          <p style="margin:0 0 6px;font-size:14px;line-height:1.5;color:${ink};"><strong>When:</strong> April 2027 — exact dates to be announced.</p>
          <p style="margin:0;font-size:14px;line-height:1.5;color:${ink};"><strong>Where:</strong> Knox College, Galesburg, IL.</p>
        </div>

        <h2 style="margin:22px 0 8px;font-size:15px;letter-spacing:0.04em;text-transform:uppercase;color:${purple};">${escapeHtml(input.nextHeading)}</h2>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${sand};">
          ${escapeHtml(input.nextBody)}
        </p>

        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${sand};">
          Questions before then? Reply to this email or write to
          <a href="mailto:knoxhacks@knox.edu" style="color:${purple};">knoxhacks@knox.edu</a>
          — the organizers read that inbox.
        </p>

        <p style="margin:0;font-size:15px;line-height:1.6;color:${sand};">
          <a href="https://www.instagram.com/knox.hacks/" style="color:${purple};">@knox.hacks</a>
          &nbsp;·&nbsp;
          <a href="${SITE_URL}" style="color:${purple};">knoxhacks.com</a>
        </p>
      </div>
      <div style="padding:16px 28px;border-top:1px solid #ece4d3;">
        <p style="margin:0;font-size:12px;line-height:1.6;color:#8b8574;">
          ${escapeHtml(input.footer)}
        </p>
      </div>
    </div>
  </body>
</html>`;
}

function build(input: LayoutInput): EmailCopy {
  return {
    subject: input.subject,
    text: renderText(input),
    html: renderHtml(input),
  };
}

/** Keep this short — it is a receipt, not a newsletter. */
export function confirmationEmail(): EmailCopy {
  return build({
    subject: "You're on the KnoxHacks 2027 list",
    heading: "You're on the list.",
    paragraphs: [
      "Thanks for signing up for KnoxHacks 2027 — Knox College's first student-run hackathon. Registration is open now, so you can save your spot at knoxhacks.com/register.",
    ],
    nextHeading: "What happens next",
    nextBody:
      "This list is for updates only — it is not a registration and your spot isn't reserved. To attend, fill in the registration form at knoxhacks.com/register. We'll also write with the schedule and event details as they are confirmed.",
    footer:
      "You're getting this because you asked for updates at knoxhacks.com. Reply with \"remove\" and we'll delete your address.",
  });
}

/** Registration confirmation: the student's receipt and proof of place. */
export function registrationEmail(firstName: string): EmailCopy {
  const name = firstName.trim();
  const greeting = name ? `Hi ${name} — your` : "Your";

  return build({
    subject: "You're registered for KnoxHacks 2027",
    heading: "You're registered.",
    paragraphs: [
      `${greeting} place at KnoxHacks 2027 is saved. Keep this email — it is your confirmation.`,
      "KnoxHacks is free to attend. Bring a laptop, a charger and your student ID.",
    ],
    nextHeading: "What happens next",
    nextBody:
      "We'll email the schedule, check-in time and the participant Discord as they are confirmed. Dates and venue details are still being finalized, and registered students get them first. Need to change an answer or withdraw? Reply to this email or write to knoxhacks@knox.edu.",
    footer: `You're getting this because you registered at knoxhacks.com. Read the privacy notice at ${PRIVACY_URL}. Reply with "remove" and we'll delete your registration.`,
  });
}

/** Returns true when the provider accepted the message. Logs and returns false otherwise. */
async function sendEmail(
  env: EmailEnv,
  to: string,
  copy: EmailCopy,
): Promise<boolean> {
  const apiKey = env.RESEND_API_KEY ?? "";
  if (!apiKey) {
    console.warn("RESEND_API_KEY is not set; skipping confirmation email");
    return false;
  }

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: env.MAIL_FROM || FALLBACK_FROM,
        to: [to],
        reply_to: REPLY_TO,
        subject: copy.subject,
        html: copy.html,
        text: copy.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error("confirmation email rejected", response.status, await response.text());
      return false;
    }

    return true;
  } catch (error) {
    console.error("confirmation email failed", error);
    return false;
  }
}

export function sendConfirmation(env: EmailEnv, to: string): Promise<boolean> {
  return sendEmail(env, to, confirmationEmail());
}

export function sendRegistrationConfirmation(
  env: EmailEnv,
  to: string,
  firstName: string,
): Promise<boolean> {
  return sendEmail(env, to, registrationEmail(firstName));
}
