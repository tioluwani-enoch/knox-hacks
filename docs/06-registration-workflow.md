# KnoxHacks 2027 — Registration Workflow

*Deliverable 06 · Technology & Registration · Draft as of 2026-12-17*

**Status:** Draft for review with Program & Executive. The registration form will live on this site (custom form; see deliverable 05, 2026-12-22). The notify list stays separate.

## 1. Goal

Give a student a clear, short path from "I want to come" to "I am checked in at the event", without collecting data we do not need.

## 2. What must be true before registration opens

- [ ] Event dates and venue confirmed by Executive.
- [ ] Eligibility decided (Knox students only, or nearby colleges too) and posted on `/rules`.
- [ ] Capacity decided with Executive and Logistics.
- [ ] Registration questions approved by Program (see deliverable 07).
- [ ] Privacy notice approved by Executive and linked on the form.
- [ ] Platform chosen and tested (deliverable 05).
- [ ] Code of Conduct and participation rules final.
- [ ] Launch announcement drafted and approved.

## 3. Proposed flow

| # | Step | Who | Where |
|---|------|-----|-------|
| 1 | Student opens the registration page | Student | `/register` |
| 2 | Reads what the event is and what they need | Student | Registration page |
| 3 | Fills the form | Student | Form fields from deliverable 07 |
| 4 | Reads consent and privacy notice | Student | Form footer |
| 5 | Agrees to Code of Conduct; chooses optional consents separately | Student | Checkboxes |
| 6 | Submits | Student | — |
| 7 | System validates and stores the record | Platform | Server-side validation |
| 8 | Student sees an on-screen confirmation and gets a confirmation email | Platform | Email |
| 9 | Organizers review, if review is required (see §5) | Program | Admin view |
| 10 | Student gets Accepted, Waitlisted or Declined email | Platform / email | — |
| 11 | Accepted student gets the event info, Discord invite and reminders | Program / Marketing | Email |
| 12 | Student checks in at the door | Logistics | Check-in list or QR (deliverable 16) |

## 4. Statuses

Recommended minimal set: **Submitted → Accepted → Checked In**, plus Waitlisted, Declined and Withdrawn when needed.

| Status | Meaning | Who sets it |
|--------|---------|-------------|
| Submitted | Application received | System |
| Under Review | A person is reviewing it (only if review is needed) | Program |
| Accepted | Place confirmed | Program / Executive |
| Waitlisted | Place held if someone drops out | Program |
| Declined | Not accepted (only if capacity is full or eligibility fails) | Program |
| Withdrawn | Student cancelled | Student / Program |
| Checked In | Student arrived at the event | Logistics |

## 5. Decisions still to make

1. **Review or auto-accept.** If capacity is large enough for everyone who applies, skip review: Submitted = Accepted. This is simpler and faster.
2. **Capacity.** Number from Executive and venue.
3. **Waitlist.** Needed only if applications are likely to exceed capacity.
4. **Eligibility check.** Knox email only, or any school email?
5. **Under-18 participants.** Decide if allowed and what consent is needed.
6. **Withdrawal and correction method.** Reply to the confirmation email, or a link in the email.

## 6. Edge cases

- **Duplicate registration.** One record per email address (lowercased). A second submission with the same email updates the existing record or is ignored with the same "received" message; never two rows.
- **Wrong information.** Student replies to the confirmation email; an organizer with access fixes it, or the confirmation email carries an edit link if the platform supports it.
- **Withdrawal.** Reply to the confirmation email or use the edit link; status becomes Withdrawn; the student gets a short confirmation.
- **Team formation.** Not collected at registration. Handled at the event and on the participant Discord.
- **Late arrivals and walk-ins.** Handled at check-in against the accepted list; a walk-in is added only if capacity allows.
- **Notify list is not registration.** Someone on the notify list is not an applicant. The two tables stay separate.

## 7. Access and data

- Access limited to named organizers approved by Executive; list kept in the handover guide.
- Export to CSV for check-in and email: each registration is copied to a Google Sheet owned by the registration lead (deliverable 05); the Sheet can be downloaded as CSV. `scripts/export-registrants.sh` (planned) exports from the database.
- See deliverable 07 for retention, deletion and the privacy checklist.

## 8. Testing checklist before launch

- [ ] Submit one valid form on desktop, tablet and phone.
- [ ] Submit with a missing required field — clear error shown.
- [ ] Submit with an invalid email — clear error shown.
- [ ] Submit the same email twice — one record, no duplicate email.
- [ ] Withdraw and re-apply — status changes correctly.
- [ ] Confirmation email arrives and is not in spam.
- [ ] Export to CSV opens in Sheets with the right columns.
- [ ] Admin view shows only the fields that were approved.
- [ ] Try an unauthenticated request to the admin view — refused.
- [ ] Spam protection works (Turnstile or platform equivalent).

## 9. Launch checklist

- [ ] All approvals in §2 done.
- [ ] Registration page linked from the nav and homepage.
- [ ] Announcement email sent to the notify list.
- [ ] Social posts ready (Marketing).
- [ ] Two organizers on call for the first 48 hours to fix issues.

## 10. Open questions for Executive / Program

1. Do we need review, or accept everyone up to capacity?
2. What is the capacity, and what is the eligibility rule?
3. Who can see registration records?
4. What is the target opening date for registration?
5. Should a minor be able to attend, and with what form of consent?
