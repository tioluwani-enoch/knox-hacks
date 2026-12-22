# KnoxHacks 2027 — Participant Data Management Plan

*Deliverable 08 · Technology & Registration · Draft as of 2026-12-17*

## 1. Principles

- Collect only what the event needs (see deliverable 07).
- Keep the notify list and the registration list **separate** — a notify signup is not an application.
- Personal data stays with named organizers only.
- Never put secrets or personal data in the public repository.

## 2. What personal data exists, and where

| Data | Where it lives | Who can see it | Retention |
|------|----------------|----------------|-----------|
| Notify list: email, source, hashed IP, timestamp | Cloudflare D1 `knoxhacks-notify` → table `subscribers` | Tech Lead, approved organizers via Cloudflare or CSV export | Delete after the registration announcement is sent and bounces/removals handled (date set by Executive) |
| Registration answers (when open) | Cloudflare D1 `knoxhacks-notify` → table `registrants` (master copy), plus a live Google Sheet copy owned by the registration lead (deliverable 05) | Named organizers: Tech Lead, registration lead, Program reviewers as approved | Delete or anonymise after the event; exact date set by Executive |
| Check-in status | Registration Sheet (organizer column) | Check-in volunteers on the door | Same as registration data |
| Confirmation email address in Resend logs | Resend account (email delivery logs) | Account owners | Resend's own retention; see Resend dashboard |
| Error alerts | Discord `#tech-alerts` channel via Workers Issues | Tech team members in that channel | Discord history; see note in §7 |

The IP address is never stored raw. The Worker hashes it with SHA-256 and keeps 12 bytes; it is used only for the 5-per-hour rate limit.

## 3. Access roles

| Role | Who | Access |
|------|-----|--------|
| Account owner | Tioluwani Enoch (Tech Lead) | Cloudflare account, Resend, domain, GitHub |
| Registration lead | Sabina Stalbekova (or as assigned) | Registration Google Sheet editor; reads CSV exports |
| Registration reviewers | Program members named by Executive | Registration Sheet — view only |
| Organizer inbox | Arbata / `knoxhacks@knox.edu` | Receives replies, removal requests, form ownership |
| Everyone else | — | No access |

Rules:

- Share the response Sheet with named accounts, never "anyone with the link".
- At least two organizers must be able to reach the form and the sheet (no single personal account).
- Every account with access turns on two-factor authentication.
- A written list of who has access is kept in the handover guide (deliverable 19).

## 4. Credentials and environment

- `RESEND_API_KEY`, `TURNSTILE_SECRET`, `DISCORD_WEBHOOK_URL`, `WEBHOOK_SECRET` live as Cloudflare Worker secrets, never in the repo.
- Local secrets are in `.dev.vars`, which is gitignored; `.gitignore` also excludes `subscribers-*.csv`.
- The only key committed to the repo is Cloudflare's **public test** Turnstile secret (`1x0000…`), used for local dev only. Production uses the real secret.
- If a secret is exposed: rotate it immediately (`npx wrangler secret put NAME`), update the matching side (Resend key or Discord webhook), and record what happened.

## 5. Export, backup and recovery

**Export**

- Notify list: `./scripts/export-subscribers.sh` → `subscribers-YYYYMMDD.csv` (local, gitignored). Import the CSV into a Google Sheet and share with named organizers.
- Registrations: the Google Sheet (live copy) → **File → Download → CSV**; or `./scripts/export-registrants.sh` from D1 (planned, deliverable 05 §7).

**Backup**

- D1: Cloudflare keeps automatic point-in-time backups (Time Travel). Before any bulk change, export a CSV copy as well.
- Google Sheet: version history is automatic; before big edits, use **File → Make a copy** as a snapshot. The database copy in D1 is the master, so a Sheet problem never loses a registration.
- A copy of both exports is kept by the Tech Lead until the retention date passes.

**Recovery**

- D1 failure: the Worker returns `{"error":"server-error"}` with a 500; Workers Issues alerts the Tech Discord channel. Restore via Cloudflare D1 Time Travel or re-import a CSV export.
- Sheet or form lost: restore from Google Drive trash or the snapshot copy.
- The site itself is static and cached by Cloudflare; the notify form is the only stateful part.

## 6. Removal and correction requests

- The site and confirmation email tell people to reply to `knoxhacks@knox.edu` (or write to it).
- Organizers delete the row in D1 (Tech Lead) and in the Sheet (Sheet owner) within 7 days and reply to confirm.
- Deletions from D1: `npx wrangler d1 execute knoxhacks-notify --remote --command "DELETE FROM subscribers WHERE email = '…'"`.
- Keep a log of requests handled (date, what was deleted, by whom) — no copy of the deleted address.

## 7. What gets logged, and what should not

- Worker errors go to Cloudflare Workers Issues and are posted into the internal Tech Discord channel by a relay.
- The relay sends only the alert text. Operators must treat that channel as internal: error text can include a status code from Resend and, rarely, request details.
- Do not share alert screenshots publicly; do not add public guests to the alerts channel.
- Never store participant data in the repo, site code, or client-side JavaScript.

## 8. Open items for Executive

- [ ] Confirm the retention period for notify list and registration data.
- [ ] Confirm who reviews registration answers and on which Google account the registration Sheet lives.
- [ ] Confirm which Knox office (if any) must approve the privacy notice.
- [ ] Confirm the deletion-request window (proposed: 7 days).
