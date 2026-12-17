# KnoxHacks 2027 — Registration Questions & Data Privacy Checklist

*Deliverable 07 · Technology & Registration · Draft as of 2026-12-17*

**Status:** Draft. Program decides what questions to ask; Executive approves privacy and consent. Technology implements and enforces the technical parts.

## 1. How to read this

- **Program** owns what we ask and why we ask it.
- **Executive** owns privacy notices, consent wording and who may access records.
- **Technology** builds the form, validates on the server, protects the data and keeps it separate from the notify list.
- Collect only what we need. Every optional question should have a reason in the table below.

## 2. Proposed questions

### Basic information

| Field | Required? | Why | Note |
|-------|-----------|-----|------|
| First name | Required | Name badge, team lists | |
| Last name | Required | Name badge, team lists | |
| Email | Required | All confirmations go here | Lowercase before storing |
| School or university | Required | Eligibility, travel planning | Default: Knox College |
| Level of study | Required | Program planning | Dropdown: first year … graduate |
| Major or field of study | Optional | Track interest, outreach | |
| Graduation year | Optional | Recruiting partners, only with consent | Verify if MLH needs it |
| Age | Conditional | Only if required by college policy or MLH membership | Decide before launch |
| Country of residence | Conditional | Only if required by MLH membership | Decide before launch |

### Experience and interests

| Field | Required? | Why |
|-------|-----------|-----|
| First hackathon? | Optional | "Yes / No / Not sure" — helps Workshop planning |
| Technical experience | Optional | "None / Some / Confident" — workshop level |
| Tracks of interest | Optional | Pick any of the six tracks; helps room planning |
| Want help finding a team? | Optional | Matches with the Discord find-a-team channel |

### Logistics (only if confirmed by Logistics)

| Field | Required? | Why |
|-------|-----------|-----|
| Dietary requirements | Optional, only if meals are confirmed | Catering |
| Accommodation or accessibility request | Optional, private text field | Only seen by the approved list below |
| Travel information | Only if travel or parking support is approved | Logistics |

Do **not** ask for: passwords, payment details (the event is free), full address, SSN, medical history, or government ID.

### Agreements

| Item | Required? | Owner | Note |
|------|-----------|-------|------|
| Agree to the Code of Conduct | Required checkbox | Executive | Link to `/code-of-conduct` |
| Agree to participation rules | Required checkbox | Program | Only when rules are final (see `/rules`) |
| Privacy notice acknowledgment | Required checkbox | Executive | Privacy notice must exist and be linked |
| Optional communication consent (marketing, photos, sponsor updates) | Optional, unticked by default | Executive | Must be separate from registration. Never required |
| MLH communications opt-in | Conditional | Executive | Only if KnoxHacks becomes an MLH Member Event; separate checkbox |

## 3. Consent and privacy checklist

- [ ] Privacy notice written, approved by Executive, and linked on the form.
- [ ] Optional consents are separate checkboxes and unticked by default.
- [ ] Withdrawal from the notify list or registration is easy: reply to the email, or a link when the platform supports it.
- [ ] Access list: named organizers only; approved by Executive; kept in the handover guide.
- [ ] Registration data is stored apart from the notify list. Different table (`registrants`), never mixed.
- [ ] All traffic is HTTPS/TLS.
- [ ] Server-side validation on every field; the browser check is only a convenience.
- [ ] No personal data in front-end code, logs, URLs or error messages.
- [ ] Passwords and API keys stay in Cloudflare secrets, never in the repo.
- [ ] Export to CSV is available to approved organizers only.
- [ ] Backup method agreed (D1 time travel and a manual export before the event).
- [ ] Retention period decided by Executive: delete or anonymize records after the event (proposal: within one year, exact date set by Executive).
- [ ] Correction or deletion request path: email `knoxhacks@knox.edu`; done within an agreed number of days.
- [ ] Data is not shared with sponsors or partners without explicit consent.
- [ ] Review with the relevant Knox College office before registration opens.

## 4. MLH requirements

MLH membership is not confirmed. Do not publish KnoxHacks as an MLH Member Event until accepted.

- The registration system must work even if KnoxHacks is not selected.
- Before launch, check the 2027 MLH Member Event Guidelines for the current required fields and consent wording.
- Fields to verify then, not assume: age, country, graduation year, MLH Code of Conduct agreement, MLH communication opt-in, optional demographic questions.
- MLH-specific fields are added only if membership is approved.

## 5. Open questions

| # | Question | Owner |
|---|----------|-------|
| 1 | Do we collect age and country at all? | Executive / Program |
| 2 | Do we allow participants under 18? | Executive |
| 3 | Which fields does Program require for team formation or workshops? | Program |
| 4 | Final privacy notice wording and retention period | Executive |
| 5 | Which Knox office must review registration and consent? | Executive |
| 6 | Is MLH membership approved, or undecided until January? | Executive |
