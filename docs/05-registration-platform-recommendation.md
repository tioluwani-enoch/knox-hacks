# KnoxHacks 2027 — Registration Platform Recommendation

*Deliverable 05 · Technology & Registration · 2026-12-22*

**Status:** Recommendation for approval by Executive and Program. On 2026-12-22 Sabina Stalbekova (Lead Organizer) said the registration form must live on the KnoxHacks website. This document records the chosen way to build that form and to get the organizer spreadsheet from it.

## 1. Decision in one line

Build the registration form on **knoxhacks.com** (same Cloudflare Worker and D1 database as the notify list), keep the **database as the master copy**, and **copy each new registration into a Google Sheet** owned by the registration lead. The copy is automatic and one-way.

## 2. Options compared

| Option | Live spreadsheet? | Safety | Cost / effort | Verdict |
|--------|-------------------|--------|---------------|---------|
| Google Form embedded in the site | Yes (built in) | Google account holds the data; weak bot control; one owner account | Low | Rejected: form cannot match our design, no Turnstile, ownership sits with one personal Google account |
| MLH OrganizerHQ / MyMLH | Not decided | Unknown until MLH membership is confirmed | Medium | Not a base choice: MLH membership is not confirmed. Must not drive the decision (see deliverable 10) |
| Third-party form tool | Yes, with a paid plan | Extra company gets participant data | Low–medium | Rejected: extra vendor, extra privacy review, no need |
| Site form → D1 only, CSV export by hand | No, export only | High: data stays with us | Low | Good backup, not the main answer: the lead must re-import the CSV each time |
| **Site form → D1 → Google Sheet copy (chosen)** | **Yes** | **High: our database is the master copy, the Sheet holds a copy, one shared secret that can only add rows** | **Medium: one small Worker route plus one Apps Script** | **Chosen** |

## 3. Why this is the smartest and safest option

- **The form is truly ours.** It uses the site's design, our Turnstile bot check, server-side validation and our Resend confirmation email. All of this is already built and tested for the notify form.
- **No data is lost.** Every registration is saved in our D1 database first. If Google is down or slow, the row waits in D1 and is copied later.
- **Sabina gets a live Sheet.** She opens one Google Sheet and sees every new registration, with filters and extra columns for status (Accepted, Waitlisted, Checked In) and notes. No CSV import at each update.
- **No Google Cloud key.** A service-account key for the Sheets API would be a powerful secret to store and protect. The Apps Script webhook needs only a shared secret. If the secret leaks, an attacker can add rows to one sheet; they cannot read data.
- **Data stays with the organizers.** The Sheet is shared with named Google accounts only. The database can be exported to CSV at any time.
- **Ready for MLH later.** If MLH membership is approved, we add the MLH fields to our own form. No migration from another platform.

## 4. How it works

1. A student opens `/register`, fills the form and passes Turnstile.
2. The browser sends the answers to `POST /api/register` on our Worker.
3. The Worker checks every field, then stores the row in D1 table `registrants`. This is the master copy. One row per lowercased email; a second submission with the same email updates the same row, never adds a second one.
4. The Worker sends the confirmation email through Resend.
5. The Worker sends the same row to the Google Sheet webhook (`SHEET_WEBHOOK_URL`) with the shared secret (`SHEET_SYNC_SECRET`).
6. If step 5 fails, the row stays marked "not copied". A scheduled Worker job (Cron Trigger) retries every 10 minutes until the Sheet accepts it. Retries are safe: the script skips a row whose database `id` is already in the Sheet.
7. Sabina works in the Sheet. Organizer columns (status, notes) live in the Sheet only and are not read back.
8. Backup: `scripts/export-registrants.sh` writes a CSV from D1 at any time; before the event, the Tech Lead keeps one CSV copy locally.

The Sheet is a **one-way copy**. If a student asks to correct an answer, the Tech Lead fixes it in D1 and the next sync updates the row in the Sheet (match on `id`). Do not edit student answers directly in the Sheet.

## 5. Safety rules

- Turnstile, honeypot and rate limit on `/api/register`, same as the notify route. The rate limit is by hashed IP; the raw IP is never stored.
- Server-side validation for every field; the browser check is only a convenience.
- Collect only the fields approved by Program (deliverable 07). No passwords, payment data, address, SSN, medical or ID data.
- Table `registrants` stays separate from `subscribers`. The notify list is not registration.
- The Sheet is shared with named Google accounts only: registration lead as editor, approved reviewers as viewer. Never "anyone with the link". Two-factor authentication on every account.
- Secrets `SHEET_WEBHOOK_URL` and `SHEET_SYNC_SECRET` live in Cloudflare Worker secrets, never in the repo.
- The Apps Script webhook only appends rows. It does not read other sheets and has no access to D1.
- No personal data in frontend code, URLs, logs or error messages.
- CSV export files are gitignored (`subscribers-*.csv` and `registrants-*.csv`).
- Retention and deletion follow deliverable 08: the Tech Lead deletes the row in D1, the Sheet owner deletes the Sheet row, and the request is logged without the address.

## 6. Steps for Sabina (Google Sheet side)

1. Create the Sheet in the KnoxHacks Google account (not a private personal account if avoidable): name it **KnoxHacks 2027 Registrations**.
2. Share it: editor for Sabina and the Tech Lead, viewer for reviewers named by Executive.
3. In the Sheet: **Extensions → Apps Script**. Delete the sample code, paste the full content of `scripts/registration-sheet-webhook.gs`, and replace `PASTE_SYNC_SECRET_HERE` with the secret sent by the Tech Lead.
4. **Deploy → New deployment → Web app**. Set *Execute as: Me* and *Who has access: Anyone*. Deploy and copy the web app URL.
5. Send the web app URL to the Tech Lead. The Tech Lead stores it in Cloudflare as `SHEET_WEBHOOK_URL` (`npx wrangler secret put SHEET_WEBHOOK_URL`).
6. Do not put the secret in the Sheet, in email or in chat channels with more than the Tech Lead and Sabina.

## 7. What the Tech Team built (2026-12-22)

Built with the proposed fields in deliverable 07; Program can still change the field list before launch.

- [x] D1 table `registrants` (migration `0002_registrants.sql`) with a `status` column and `sheet_synced_at`.
- [x] Worker route `POST /api/register`: full validation, Turnstile (`action: "register"`), honeypot, rate limit (10 per IP hash per hour), duplicate handling (same email updates the row, keeps the id), confirmation email, Sheet push.
- [x] Scheduled Worker job (`*/10 * * * *`) to retry rows where `sheet_synced_at IS NULL`.
- [x] `/register` page with the form and links to the Code of Conduct and the privacy notice; `/privacy` page added (draft wording).
- [x] `scripts/export-registrants.sh` (same pattern as `export-subscribers.sh`).
- [x] Tested on local `wrangler dev` with a mock webhook: 405, 400, 403, honeypot, valid signup, duplicate update, Sheet push, failed push retried by the scheduled job, client-side validation. `npm run build` passes.
- [ ] Deployed and tested with the real Google Sheet (needs the web app URL and secrets, see §6).
- [ ] Remote migration applied: `npx wrangler d1 execute knoxhacks-notify --remote --file migrations/0002_registrants.sql`.

## 8. Open questions for Executive and Program

1. Who owns the KnoxHacks Google account and the Sheet? At least two organizers must have access.
2. Final field list and consent wording (deliverable 07).
3. Does registration need review, or does Submitted mean Accepted? (See deliverable 06 §5.)
4. Retention date for `registrants` and for the Sheet.
5. Which Knox office must review the privacy notice before registration opens.
