# KnoxHacks 2027 — Website Security & Technical Testing Checklist

*Deliverable 12 · Technology & Registration · 2026-12-17*

Checks marked **✓** were run against the live site or the repo on 2026-12-17. Items marked **open** need a decision or follow-up.

## 1. Production environment

| Check | Status | Evidence |
|-------|--------|----------|
| Sensitive credentials are not publicly accessible | ✓ | `wrangler secret list` shows `RESEND_API_KEY`, `TURNSTILE_SECRET`, `DISCORD_WEBHOOK_URL`, `WEBHOOK_SECRET` as secrets; repo grep finds no `re_` key or API token |
| Secrets stay out of git | ✓ | `.dev.vars` and `subscribers-*.csv` are gitignored (`git check-ignore`) |
| Only a public test value is in code | ✓ | The Turnstile test secret `1x0000…` is Cloudflare's public sample, used by `wrangler dev` only; production checks the real secret's action (`notify`) and hostname |
| HTTPS only | ✓ | HSTS `max-age=31536000; includeSubDomains` on every response; `www` redirects 301 to apex |
| Security headers | ✓ | `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy` (camera, microphone, geolocation, payment off), `Content-Security-Policy: frame-ancestors 'self'` |
| `robots.txt` and `sitemap.xml` correct | ✓ | Both served as text/xml with the right content types (before this change the SPA returned HTML with 200) |

## 2. Application security

| Check | Status | Notes |
|-------|--------|-------|
| Input validation (server side) | ✓ | `/api/notify`: JSON parse failure → 400; email regex + 254-char cap → 400; source capped to 64 chars; wrong method → 405. Verified live: `400`, `403`, `405` |
| Turnstile verification | ✓ | Server calls `siteverify` with the token and IP; requires success, `action === "notify"` and an allowed hostname (`knoxhacks.com`, `www.knoxhacks.com`) |
| Honeypot | ✓ | Hidden `company` field; filled → normal `{ok:true}` answer, nothing stored |
| Rate limiting | ✓ | 5 signups per IP hash per hour; 429 after that. IPs stored as SHA-256 prefix only |
| Duplicate handling | ✓ | `INSERT OR IGNORE` on lowercased email; same answer either way; repeat signups send no email |
| Database access | ✓ | D1 binding `DB` only inside the Worker; no public SQL endpoint; no admin view exposed |
| Personal data not in frontend code | ✓ | No email addresses or subscriber data in the built JS/HTML |
| Errors do not leak internals | ✓ | API answers are generic JSON (`invalid-email`, `verification-failed`, `rate-limited`, `server-error`); stack traces only go to Cloudflare logs |
| Email header injection / abuse | ✓ | `to` is validated as a single address pattern, `from` and `reply_to` are constants, Resend key never leaves the Worker |
| Alert relay abuse | ✓ | `/api/hook/discord` accepts POST only (405 otherwise), requires the `cf-webhook-auth` secret (403 otherwise, verified live), sends `allowed_mentions: {parse: []}`, truncates to 1900 chars, and does not echo arbitrary formatting |
| Dependencies | ✓ | `npm audit`: 0 known vulnerabilities (production and dev). Minor updates available: `react-router-dom` 7.18.8, `@types/react` 19.3.4 — optional |
| Supply chain / build | ✓ | Only 3 runtime dependencies (react, react-dom, react-router-dom); no CDN scripts in the app; lockfile committed (`bun.lock`) |

## 3. Open items

- **Error alerts contain some operational detail.** Workers Issues posts to the internal Discord channel; error text can include Resend's rejection message. Keep the channel private to the Tech team. Consider a fuller Content-Security-Policy later (currently only `frame-ancestors`).
- **Soft 404:** unknown paths return HTTP 200 with the 404 page. No security impact; SEO issue (see accessibility report).
- **DMARC** is `p=none` (monitor only) — enough for now; tighten to `quarantine` later only after checking reports.
- **Backups / recovery** are documented in deliverable 08; D1 Time Travel is the primary recovery path. A manual export before the event is still to be scheduled.
- **Vulnerability reporting path:** who should be contacted if someone finds a problem? Proposed: `knoxhacks@knox.edu` from the Tech Lead's inbox, plus the ITS contact once James Stevens confirms. Executive to confirm whether the college wants to be notified first.
- **Security review cadence:** re-run this checklist before opening registration and again before the event.

## 4. How to re-run the checks

```bash
# headers, robots, redirect
curl -sSI https://knoxhacks.com/ | grep -iE 'strict-transport|x-content-type|x-frame|referrer|permissions|content-security'
curl -sSI https://www.knoxhacks.com/ | head -3
curl -sSI https://knoxhacks.com/robots.txt | head -3

# API contract
curl -s -X POST https://knoxhacks.com/api/notify -H 'content-type: application/json' -d '{"email":"x@y.co","token":""}' -w ' %{http_code}\n'

# dependencies
npm audit

# secrets present (names only)
npx wrangler secret list
```
