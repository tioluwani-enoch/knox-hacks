/**
 * The one email a subscriber receives: "you're on the list".
 *
 * Sent through Resend's REST API with a plain `fetch` call, so the Worker keeps
 * no SDK dependency. Sending is best effort — a signup that reaches D1 must not
 * fail because the mail provider hiccuped, so failures are logged, not returned.
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const REPLY_TO = "knoxhacks@knox.edu";
const FALLBACK_FROM = "KnoxHacks <noreply@knoxhacks.com>";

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

/** Keep this short — it is a receipt, not a newsletter. */
export function confirmationEmail(): EmailCopy {
  const subject = "You're on the KnoxHacks 2027 list";

  const text = [
    "You're on the list.",
    "",
    "Thanks for signing up for KnoxHacks 2027 — Knox College's first",
    "student-run hackathon. We'll write once, the moment registration opens.",
    "",
    "When: April 2027 — exact dates to be announced.",
    "Where: Knox College, Galesburg, IL.",
    "",
    "What happens next",
    "Registration isn't open yet, so this is not a registration and your spot",
    "isn't reserved. When it opens you'll get one email with the link and the",
    "deadlines. No newsletter, no drip campaign.",
    "",
    "Questions before then? Reply to this email or write to",
    "knoxhacks@knox.edu — the organizers read that inbox.",
    "",
    "Instagram: @knox.hacks",
    "Site: https://knoxhacks.com",
    "",
    "You're getting this because you asked for it at knoxhacks.com.",
    "Reply with \"remove\" and we'll delete your address.",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px 12px;background:${parchment};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:${ink};">
    <div style="max-width:560px;margin:0 auto;background:#fffdf8;border:1px solid #e4dcc9;border-radius:16px;overflow:hidden;">
      <div style="background:${purple};padding:22px 28px;">
        <p style="margin:0;font-size:13px;letter-spacing:0.16em;text-transform:uppercase;color:#e9ddf7;">KnoxHacks 2027</p>
      </div>
      <div style="padding:28px;">
        <h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;color:${ink};">You're on the list.</h1>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${sand};">
          Thanks for signing up for KnoxHacks 2027 — Knox College's first student-run
          hackathon. We'll write once, the moment registration opens.
        </p>

        <div style="margin:20px 0;padding:16px 18px;background:${parchment};border-radius:12px;">
          <p style="margin:0 0 6px;font-size:14px;line-height:1.5;color:${ink};"><strong>When:</strong> April 2027 — exact dates to be announced.</p>
          <p style="margin:0;font-size:14px;line-height:1.5;color:${ink};"><strong>Where:</strong> Knox College, Galesburg, IL.</p>
        </div>

        <h2 style="margin:22px 0 8px;font-size:15px;letter-spacing:0.04em;text-transform:uppercase;color:${purple};">What happens next</h2>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${sand};">
          Registration isn't open yet, so this is not a registration and your spot isn't
          reserved. When it opens you'll get one email with the link and the deadlines.
          No newsletter, no drip campaign.
        </p>

        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${sand};">
          Questions before then? Reply to this email or write to
          <a href="mailto:knoxhacks@knox.edu" style="color:${purple};">knoxhacks@knox.edu</a>
          — the organizers read that inbox.
        </p>

        <p style="margin:0;font-size:15px;line-height:1.6;color:${sand};">
          <a href="https://www.instagram.com/knox.hacks/" style="color:${purple};">@knox.hacks</a>
          &nbsp;·&nbsp;
          <a href="https://knoxhacks.com" style="color:${purple};">knoxhacks.com</a>
        </p>
      </div>
      <div style="padding:16px 28px;border-top:1px solid #ece4d3;">
        <p style="margin:0;font-size:12px;line-height:1.6;color:#8b8574;">
          You're getting this because you asked for it at knoxhacks.com.
          Reply with "remove" and we'll delete your address.
        </p>
      </div>
    </div>
  </body>
</html>`;

  return { subject, html, text };
}

/** Returns true when the provider accepted the message. Logs and returns false otherwise. */
export async function sendConfirmation(
  env: EmailEnv,
  to: string,
): Promise<boolean> {
  const apiKey = env.RESEND_API_KEY ?? "";
  if (!apiKey) {
    console.warn("RESEND_API_KEY is not set; skipping confirmation email");
    return false;
  }

  const { subject, html, text } = confirmationEmail();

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
        subject,
        html,
        text,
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
