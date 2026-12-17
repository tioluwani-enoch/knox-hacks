# KnoxHacks 2027 — ITS & Network Infrastructure Requirements

*Deliverable 17 (initial requirements) · Technology & Registration · 2026-12-17*

Note: the ITS contact named in the workflow document is **James Stevens**; the meeting request is in process (per the document). Until that meeting happens, this is the list of questions and the working assumptions to confirm.

## 1. Working assumptions (to confirm, not yet facts)

- 100–150 participants, 24-hour format, one main venue room plus at least one workshop/presentation room.
- Each participant brings a laptop and a phone; most also bring a charger. Assume ~2–3 devices per person.
- Participants need GitHub, package registries (npm, PyPI), Discord, MLH/Discord hosts, Google services, and AI/dev tools.
- Some participants may be from other colleges and not have a Knox login.
- The event could run overnight (overnight access is not yet confirmed).

## 2. Network questions for ITS

### Wi-Fi capacity and access

| # | Question | Why it matters |
|---|----------|----------------|
| N1 | What Wi-Fi capacity does the venue support (clients and throughput)? Can it hold 150–300 devices for 24 hours? | 150 people on shared Wi-Fi is the single biggest technical risk of the weekend |
| N2 | Is there a guest network for non-Knox participants? How do they get access (codes, captive portal, sponsored accounts)? | Nearby-college students may not have Knox logins |
| N3 | Is the network monitored overnight? Who do we call at 2 AM if it drops? | Overnight build session |
| N4 | Can we get a wired connection or dedicated access point for the check-in desk and demo room? | Check-in and judging need to work |
| N5 | What should we do if the Wi-Fi fails? Is there a fallback (mobile hotspot, second AP)? | Contingency planning |

### Restrictions and security requirements

| # | Question | Why it matters |
|---|----------|----------------|
| R1 | Are any ports or protocols blocked that developers expect (SSH, WebSockets, `npm`/`pip` installs, Docker, local dev servers, mDNS/`.local`)? | Some tools fail silently on restrictive networks |
| R2 | Are personal hardware devices (routers, hubs, wired ethernet) allowed? | Presenters and teams sometimes bring their own |
| R3 | Does ITS require device registration, antivirus or a specific network login for guests? | Onboarding at check-in |
| R4 | Are there cybersecurity requirements we should pass to participants (e.g. no network scanning)? | Code of Conduct / rules wording |
| R5 | Is client isolation enabled on Wi-Fi? | If yes, teams cannot demo from a laptop to a judge's device over the local network |
| R6 | Do we need any certificate or VPN for off-campus tools? | Same as R1 |

### Technical support and schedule

| # | Question | Why it matters |
|---|----------|----------------|
| S1 | Is ITS support available overnight, or which emergency contact should we use? | We need an escalation path during the 24-hour build |
| S2 | What support will ITS provide on event day — on-site, phone, or ticket? | Planning the help desk |
| S3 | Can we test the network in the venue before the event (e.g. the day before)? | Pre-event testing catches surprises |
| S4 | Which rooms can we use, and what is the network capacity in each? | Workshop and demo rooms |

## 3. Equipment and venue needs (coordinate with Logistics and Facilities)

| Need | Per room | Notes |
|------|----------|-------|
| Projector or large display | Main room, workshop room | Confirm HDMI/USB-C adapters available |
| Microphones | Main room (opening, demos) | Handheld or lapel with backup |
| Power | One outlet per 2–3 participants | Coordinate with Facilities; ask about extension cords and surge protection |
| Tables and seating | Team clusters of 2–4 | Logistics owns the layout |
| Quiet/rest space | If overnight is approved | Executive/Logistics |
| Signs | Check-in, rooms, help desk, quiet room | Print in advance |

## 4. Electrical and overnight (with Logistics & Facilities)

- How many outlets are in the main room, and can Facilities add power strips?
- Is the building open overnight, and which doors stay unlocked/accessible?
- Who locks up, and who holds keys or access cards?
- Is there an emergency contact for Facilities during the event?

## 5. Escalation path (to fill after the ITS meeting)

| Time | Problem | First contact | Second contact |
|------|---------|---------------|----------------|
| Event hours | Wi-Fi down | ITS help desk (number TBD) | James Stevens (contact TBD) |
| Overnight | Wi-Fi down | ITS after-hours (TBD) | Tech Lead on call (TBD) |
| Any time | Medical or safety | Campus security (TBD) | Executive on call (TBD) |

## 6. Before the event

- [ ] Send this document to James Stevens before the meeting.
- [ ] Hold the ITS meeting with Executive.
- [ ] Walk the venue with Logistics and ITS.
- [ ] Run a load test at the venue if allowed (many devices, package installs).
- [ ] Print the escalation card for the Tech help desk.
- [ ] Confirm equipment list with Logistics and the budget with Finance.
