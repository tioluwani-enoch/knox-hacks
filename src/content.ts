/**
 * Every string on the site lives here.
 *
 * Copy owners: Marketing (brand + voice), Program (tracks, schedule, judging),
 * Finance (sponsorship), Executive (dates, approvals). Edit this file only —
 * components read from it, so text changes never require touching JSX.
 *
 * Nothing here may state a confirmed date, venue, sponsor or partner until the
 * college has approved it. When something is confirmed, update it here and drop
 * the "to be announced" framing around it.
 */

export const site = {
  name: "KnoxHacks",
  year: "2027",
  tagline: "Knox College's first student-run hackathon.",
  /** Single source of truth for the event date string. */
  dates: "April 2027 — dates to be announced",
  dateShort: "April 2027",
  location: "Knox College · Galesburg, Illinois",
  locationShort: "Knox College, Galesburg, IL",
  domain: "knoxhacks.com",
  domainUrl: "https://knoxhacks.com",
  instagramHandle: "@knox.hacks",
  instagramUrl: "https://www.instagram.com/knox.hacks/",
  /** Notify-me endpoint, served by the Worker in worker/index.ts. */
  applyEndpoint: "/api/notify",
  /** Registration endpoint, served by the Worker in worker/index.ts. */
  registerEndpoint: "/api/register",
  /** Public Turnstile site key. The secret lives in the Worker's env, never here. */
  turnstileSiteKey: "0x4AAAAAAGeu4JRc4_OVY83o",
  /** Official KnoxHacks address, active as of December 2026. */
  contactEmail: "knoxhacks@knox.edu",
};

export const navLinks = [
  { href: "/about", label: "About" },
  { href: "/tracks", label: "Tracks" },
  { href: "/schedule", label: "Schedule" },
  { href: "/team", label: "Team" },
  { href: "/sponsors", label: "Sponsors" },
  { href: "/faq", label: "FAQ" },
] as const;

export const hero = {
  eyebrow: "Knox College's first hackathon",
  title: "Build something real in 24 hours.",
  lead: "KnoxHacks is an interdisciplinary sprint where students turn an idea into a working prototype. Bring your major, bring your curiosity — you do not need to be a programmer to take part.",
  primaryCta: { label: "Register", href: "/register" },
  secondaryCta: { label: "See the tracks", href: "/tracks" },
  stats: [
    { value: "24", label: "Hours to build" },
    { value: "6", label: "Challenge tracks" },
    { value: "2–4", label: "People per team" },
    { value: "$0", label: "Cost to attend" },
  ],
  imageAlt:
    "Illustration of a red fox sitting among dark pines at dusk under a purple sky",
} as const;

/** Scrolling one-liners under the hero. Decorative, but keep it factual. */
export const ticker = [
  "24 hours",
  "Free to attend",
  "Every major",
  "Six tracks",
  "Teams of 2–4",
  "Workshops all weekend",
  "Mentors on site",
  "Knox College, Galesburg",
] as const;

export const home = {
  eyebrow: "Start here",
  title: "One weekend. Every major. No experience required.",
  lead: "KnoxHacks is Knox College's first student-run hackathon: 24 hours, a team of two to four, and mentors and workshops to get you from an idea to a working prototype. Dates and tracks are still being confirmed — the plan so far is below.",
  whatYouDo: {
    eyebrow: "What you'll actually do",
    title: "Four things happen in those 24 hours.",
    items: [
      {
        title: "Build",
        body: "Form a team of two to four and pick a problem inside a track. The goal is a prototype that runs, not a perfect product.",
      },
      {
        title: "Learn",
        body: "Workshops run all weekend and assume nothing. Prototyping, APIs, AI tools, product design and how to pitch what you made.",
      },
      {
        title: "Meet people",
        body: "Mentors who work in the field, Knox alumni, and students from majors you never get to talk to during the term.",
      },
      {
        title: "Demo",
        body: "Every team presents to judges from its track. Prizes go to the problem and the execution, not how polished the slides are.",
      },
    ],
  },
  weekend: {
    eyebrow: "The weekend",
    title: "Saturday morning to Sunday afternoon.",
    lead: "Check-in and the opening ceremony come first, then the clock starts on a 24-hour build. Demos and awards close it out.",
    items: [
      { time: "Sat 8:00 AM", label: "Check-in, breakfast, then team formation" },
      { time: "Sat 10:00 AM", label: "Building starts — 24 hours on the clock" },
      { time: "Sun 10:00 AM", label: "Submissions close" },
      { time: "Sun 1:00 PM", label: "Demos, judging and awards" },
    ],
    cta: { label: "See the full schedule", href: "/schedule" },
  },
  tracksPreview: {
    eyebrow: "Challenge tracks",
    title: "A track is a category, not an assignment.",
    lead: "Pick the problem inside it. Build software or a prototype with no code at all — the six working themes are below.",
    cta: { label: "See all six tracks", href: "/tracks" },
  },
  involved: {
    eyebrow: "Get involved",
    title: "There's a way in whatever your role is.",
    items: [
      {
        title: "Hack with us",
        body: "Students from any major and any experience level. Registration is open — fill in the form and we'll email your confirmation.",
        cta: { label: "Register", href: "/register" },
      },
      {
        title: "Mentor or judge",
        body: "A few hours with teams working on problems in your field. Faculty, alumni and local professionals are all welcome.",
        cta: { label: "Contact us", href: "/contact" },
      },
      {
        title: "Sponsor a track",
        body: "Fund a prize, a meal or a workshop — or send tools, credits or mentors instead of money.",
        cta: { label: "Sponsorship options", href: "/sponsors" },
      },
    ],
  },
  faqTeaser: {
    eyebrow: "FAQ",
    title: "The three questions people ask first.",
    cta: { label: "All questions", href: "/faq" },
  },
} as const;

export const about = {
  eyebrow: "About",
  title: "A hackathon built for every major.",
  lead: "A hackathon is a sprint: small teams pick a problem and build a real solution in a fixed amount of time. KnoxHacks runs 24 hours, and the teams that do best are rarely the ones with the most programmers — they are the ones who understand the problem.",
  mission: {
    heading: "Our mission",
    body: "To empower students to turn ideas into real-world solutions through hands-on innovation, interdisciplinary collaboration and community partnerships.",
  },
  vision: {
    heading: "Our vision",
    body: "An annual tradition at Knox College that connects students, alumni, businesses and professionals — and keeps creating value long after the closing ceremony.",
  },
  pillars: [
    {
      title: "Hands-on learning",
      body: "You leave with something you built, not just notes from a talk. Workshops run all weekend for first-timers and experienced builders alike.",
    },
    {
      title: "Interdisciplinary teams",
      body: "Business, design, computer science, psychology, economics, the arts. Every track needs more than code to be worth building.",
    },
    {
      title: "Real-world problems",
      body: "Tracks are drawn from agriculture, sustainability, health, education, finance and games — with mentors who work in those fields.",
    },
  ],
  forWho: [
    "First-time hackers — workshops and mentors are there for exactly this",
    "Experienced builders who want a weekend to ship something",
    "Designers, writers and business students who want a technical team",
    "Anyone who has never been to a hackathon and is curious",
  ],
} as const;

export const tracks = {
  eyebrow: "Challenge tracks",
  title: "Six tracks. Pick your problem.",
  lead: "A track is a category, not an assignment. You choose the specific problem inside it, and you can build software or a prototype with no code at all.",
  note: "Track names are a working list and may change before registration opens. Final track descriptions will be published with the schedule.",
  items: [
    {
      id: "agtech",
      name: "AgTech",
      summary:
        "Technology for farming and food systems — from precision agriculture to tools for small growers around Galesburg.",
    },
    {
      id: "sustainability",
      name: "Sustainability",
      summary:
        "Climate, energy, waste and land use. Build something that helps a campus, a town or a farm waste less and last longer.",
    },
    {
      id: "health",
      name: "Health & Wellness",
      summary:
        "Care access, mental health, accessibility and healthy habits — for students, patients or the people who support them.",
    },
    {
      id: "education",
      name: "Education",
      summary:
        "Learning tools, tutoring, language access and classroom support for schools and community programs.",
    },
    {
      id: "fintech",
      name: "FinTech",
      summary:
        "Money made legible: budgeting, financial literacy, payments and tools for small businesses and nonprofits.",
    },
    {
      id: "gaming",
      name: "Gaming",
      summary:
        "Games, playful tools and interactive experiences — including games built to teach or to help.",
    },
  ],
} as const;

export const schedule: {
  eyebrow: string;
  title: string;
  lead: string;
  note: string;
  days: {
    day: string;
    label: string;
    items: { time: string; title: string; detail?: string }[];
  }[];
} = {
  eyebrow: "Schedule",
  title: "One weekend, start to finish.",
  lead: "A 24-hour build inside a two-day event. Check-in and the opening ceremony come first, then the clock starts.",
  note: "Preliminary and subject to change. Final times, venues and overnight access depend on college approval.",
  days: [
    {
      day: "Saturday",
      label: "Welcome, form teams, start building",
      items: [
        { time: "8:00 AM", title: "Check-in & breakfast", detail: "Name tags, Wi-Fi details and directions to each space." },
        { time: "9:00 AM", title: "Opening ceremony", detail: "Welcome from the organizers, mission, schedule and prizes." },
        { time: "9:30 AM", title: "Tracks, rules & judging briefing", detail: "How the weekend works and what a finished project looks like." },
        { time: "10:00 AM", title: "Team formation & icebreakers", detail: "Find teammates from other majors. Solo attendees get matched." },
        { time: "10:30 AM", title: "Workshops & mentor introductions", detail: "Prototyping, APIs, AI tools, product design and pitching." },
        { time: "11:30 AM", title: "Project planning", detail: "Pick your problem and define the smallest prototype worth building." },
        { time: "12:00 PM", title: "Lunch & networking" },
        { time: "1:00 PM", title: "Build session & mentor office hours" },
        { time: "6:30 PM", title: "Dinner" },
        { time: "7:30 PM", title: "Build session continues" },
        { time: "10:00 PM", title: "Optional activities & late-night snacks" },
      ],
    },
    {
      day: "Sunday",
      label: "Finish, demo, celebrate",
      items: [
        { time: "8:00 AM", title: "Breakfast & morning check-in", detail: "Final schedule and submission reminders." },
        { time: "9:00 AM", title: "Final build push" },
        { time: "10:00 AM", title: "Submissions close", detail: "Development stops. Demos and slides are fair game." },
        { time: "10:00 AM", title: "Demo preparation & setup", detail: "Presentation rooms assigned, projectors and Wi-Fi tested." },
        { time: "11:00 AM", title: "Project demos & judging", detail: "Teams present to judges from the field their track covers." },
        { time: "12:30 PM", title: "Judges deliberate · participants network" },
        { time: "1:00 PM", title: "Closing ceremony & awards" },
        { time: "1:30 PM", title: "Photos, feedback & cleanup" },
      ],
    },
  ],
};

export const team = {
  eyebrow: "Organizing team",
  title: "Around 25 students, six working groups.",
  lead: "KnoxHacks is student-led, with support from the Knox College Career Center. Each group owns one part of the weekend and reports to the executive team.",
  note: "Portraits and the full roster are being finalized — team member bios will be published closer to registration.",
  groups: [
    {
      name: "Executive",
      blurb: "Coordinates the timeline, college approvals, partner relationships and cross-team decisions.",
      working: "Master timeline, proposal and the organizer playbook",
    },
    {
      name: "Marketing & Outreach",
      blurb: "Owns the brand, social media, campus promotion and outreach to nearby colleges.",
      working: "Logo, brand kit and the content calendar",
    },
    {
      name: "Technology & Registration",
      blurb: "Builds this website, registration, check-in tools and event-day technical support.",
      working: "This site, the registration plan and the event tech",
    },
    {
      name: "Program & Participant Experience",
      blurb: "Designs the tracks, workshops, mentorship, judging and the participant journey.",
      working: "Track descriptions, judging rubric and the 24-hour schedule",
    },
    {
      name: "Logistics, Venue & Safety",
      blurb: "Handles venues, food, equipment, accessibility, overnight access and emergency planning.",
      working: "Venue comparison, food estimates and the safety plan",
    },
    {
      name: "Sponsorship, Finance & Partnerships",
      blurb: "Builds the budget, the sponsorship package and relationships with supporters.",
      working: "Revised budget, sponsorship tiers and the contact tracker",
    },
  ],
} as const;

export const sponsors = {
  eyebrow: "Sponsors & partners",
  title: "Backed by people who want students to build.",
  lead: "Sponsors fund food, prizes and supplies. Partners contribute mentors, challenges and expertise. Every name listed here has agreed to be listed.",
  note: "No sponsors or partners are announced yet. Confirmed supporters will appear here once agreements are signed and approved.",
  current: [
    {
      name: "Knox College Career Center",
      kind: "Institutional support",
      detail: "Advisor support, campus connections and event resources.",
    },
  ],
} as const;

export const becomeSponsor = {
  eyebrow: "Sponsorship",
  title: "Become a sponsor.",
  lead: "KnoxHacks brings 100–150 students from across majors and nearby colleges into one room for 24 hours. Sponsors get their name in front of students who are building things, hiring-ready, and looking for their next opportunity.",
  reasons: [
    {
      title: "Meet students mid-build",
      body: "See how participants actually use tools and solve problems, not just how they answer interview questions.",
    },
    {
      title: "Recruit early",
      body: "Talk to sophomores and juniors before they start applying — including students outside computer science.",
    },
    {
      title: "Sponsor a track or a prize",
      body: "Put your name on a challenge track, a prize category, meals or coffee. Track prizes are awarded by judges from that field.",
    },
    {
      title: "In-kind support counts",
      body: "Platform credits, food, printing and swag are as useful as funding — and often easier to approve.",
    },
  ],
  note: "Tiers, benefits and amounts are being finalized with the Career Center. Ask for the sponsorship package and we will send the current version.",
  cta: { label: "Request the sponsorship package", href: "/contact" },
  fine: "We do not accept funds or promise benefits before college approval. Every sponsorship is confirmed in writing first.",
} as const;

export const faq = {
  eyebrow: "FAQ",
  title: "Questions people actually ask.",
  lead: "If something is missing, ask us — a real organizer answers.",
  items: [
    {
      q: "Do I need to know how to code?",
      a: "No. Teams need designers, writers, researchers and business students as much as programmers. Workshops are built for people attending their first hackathon, and mentors are available all weekend.",
    },
    {
      q: "How much does it cost?",
      a: "Nothing. KnoxHacks is free for participants, including meals. There is no entry fee and no paid tier.",
    },
    {
      q: "Who can attend?",
      a: "Knox College students first. We are exploring invitations to nearby colleges, which depends on venue capacity and budget — we will publish eligibility before registration opens.",
    },
    {
      q: "What is the team size?",
      a: "Two to four people. You can come with a team or arrive alone and get matched during team formation. Final rules on solo entries will be published with registration.",
    },
    {
      q: "What do I actually build?",
      a: "Something inside one of the six tracks. A working prototype is the goal — software, or a designed and tested concept — and you choose the specific problem.",
    },
    {
      q: "Do I have to stay overnight?",
      a: "Overnight access depends on college approval and is not confirmed yet. The build runs 24 hours; we will publish the exact overnight policy, supervision and rest space before registration.",
    },
    {
      q: "What should I bring?",
      a: "Your laptop, charger, student ID, a water bottle and anything you need to be comfortable for a long night. We will publish a full list with the schedule.",
    },
    {
      q: "Will there be food?",
      a: "Yes — meals and snacks across the weekend, including vegetarian, vegan and allergy-aware options. Final menus depend on catering and sponsorship.",
    },
    {
      q: "How do I register?",
      a: "Fill in the form at knoxhacks.com/register. It takes about two minutes, it is free, and you get a confirmation email straight away. Need to change an answer or cancel? Reply to that email and we will update or remove your registration.",
    },
    {
      q: "Can my company sponsor or send judges?",
      a: "Yes, and we would like to hear from you. Request the sponsorship package from the sponsorship section and we will follow up with current tiers.",
    },
  ],
} as const;

export const apply = {
  eyebrow: "Updates",
  title: "Get event updates by email.",
  lead: "Registration is open — the form is at /register. Leave your email here if you also want updates before the event: one confirmation now, then only what you need to know.",
  fieldLabel: "Email address",
  placeholder: "you@knox.edu",
  button: "Notify me",
  submitting: "Saving…",
  consent:
    "We use this address only for KnoxHacks updates. This is not a registration — to attend, fill in the form at /register. Ask us to remove you at any time.",
  successTitle: "You're on the list.",
  successBody:
    "A confirmation is on its way to your inbox. We'll write when the schedule and event details are final.",
  errorInvalid: "That email doesn't look right — check it and try again.",
  errorCaptcha:
    "Hold on a second — the spam check hasn't finished. Give it a moment and try again.",
  errorGeneric: "Something went wrong on our end. Try again in a moment.",
  footnote: "Prefer social? Updates also go out on Instagram.",
} as const;

export const contact = {
  eyebrow: "Contact",
  title: "Talk to the organizers.",
  lead: "Questions about attending, sponsoring, judging or bringing a team from another college — the fastest route is below.",
  cards: [
    {
      label: "Email",
      value: site.contactEmail,
      note: "The organizers read this inbox. Questions about attending, judging or sponsoring are all welcome.",
      href: `mailto:${site.contactEmail}`,
    },
    {
      label: "Instagram",
      value: site.instagramHandle,
      note: "Announcements, countdowns and behind-the-scenes from the organizing team.",
      href: site.instagramUrl,
    },
    {
      label: "Website",
      value: site.domain,
      note: "This site is the official source for dates, tracks and registration.",
      href: site.domainUrl,
    },
    {
      label: "Sponsorship",
      value: "Request the package",
      note: "Tiers, track sponsorship and in-kind options. We reply to every enquiry.",
      href: "/sponsors",
    },
  ],
} as const;

export const codeOfConduct = {
  eyebrow: "Code of Conduct",
  title: "Everyone here is welcome, and expected to act like it.",
  intro:
    "KnoxHacks is meant to be a place where a first-time attendee can walk in alone and feel safe for 24 hours. That only works if everyone — participants, organizers, mentors, judges, sponsors and volunteers — agrees to the same standard.",
  note: "This is a summary. The full KnoxHacks Code of Conduct is being finalized with the Knox College Career Center and will be published — with a named reporting contact — before registration opens. Until then, we adopt the Major League Hacking Code of Conduct as our baseline.",
  sections: [
    {
      heading: "What we expect",
      body: "Be respectful of differing experience levels, majors and backgrounds. Assume good faith. Give credit for work that isn't yours. Ask before photographing or recording anyone. Follow instructions from organizers and campus staff, especially around safety and overnight access.",
    },
    {
      heading: "What is not tolerated",
      body: "Harassment, intimidation, discriminatory jokes or slurs, unwelcome sexual attention, deliberate exclusion, sustained disruption of talks or workshops, and damaging other teams' work. This applies in person, in the event Discord, and on social media during the event.",
    },
    {
      heading: "Who it covers",
      body: "Everyone at the event and everyone representing it online — participants, organizers, volunteers, mentors, judges, sponsors and guests. Organizers are held to the same standard, and organizers do not compete in the event they run.",
    },
    {
      heading: "Reporting and response",
      body: "If something happens, tell any organizer, or use the reporting contact published with the final policy. Reports are handled privately by the executive team with the Career Center advisor. Organizers may warn, remove a project from judging, or ask someone to leave the event, and will prioritize the safety of the person reporting.",
    },
  ],
} as const;

export const rules = {
  eyebrow: "Rules & Eligibility",
  title: "What counts as a valid entry.",
  intro:
    "Short version: build something new during the weekend, inside a track, with a team of two to four, and be ready to demo it. The details below are provisional.",
  note: "Provisional. The final rule set is published with registration and, if KnoxHacks joins MLH, will also follow MLH member event requirements.",
  items: [
    {
      term: "Eligibility",
      detail:
        "Open to currently enrolled students, including high school students. Whether nearby colleges can attend depends on venue capacity — eligibility will be published before registration opens.",
    },
    {
      term: "Team size",
      detail:
        "Two to four people. Come with a team or join one during team formation. Whether solo entries are allowed is still being decided.",
    },
    {
      term: "Cost",
      detail: "Free. No entry fee, no paid tiers, no pay-to-win prizes.",
    },
    {
      term: "Original work",
      detail:
        "Everything is built during the event. You may use open-source libraries, APIs, frameworks and pre-existing assets, but the project itself must be new this weekend and you must credit what you did not write.",
    },
    {
      term: "What to submit",
      detail:
        "A working prototype, a short description of the problem, and a demo. Submission platform and exact requirements will be published with the schedule.",
    },
    {
      term: "Organizers and judges",
      detail:
        "Organizers do not compete in the event they run, and neither do judges or sponsors. This keeps judging honest.",
    },
    {
      term: "Conduct",
      detail:
        "The Code of Conduct applies for the whole event. Breaking it can end a team's participation.",
    },
    {
      term: "Overnight access",
      detail:
        "Working overnight depends on college approval. Access, supervision and rest arrangements will be published before the event — do not assume a space is open all night.",
    },
  ],
  judging: {
    title: "How projects are judged",
    criteria: [
      { name: "Problem", detail: "How well the team understood the problem and who it is for." },
      { name: "Innovation", detail: "How creative the approach is, not how much code it took." },
      { name: "Impact", detail: "How useful the solution could actually be." },
      { name: "Execution", detail: "How well it works and how far the team got in 24 hours." },
      { name: "Presentation", detail: "How clearly the team explains the problem, the build and what's next." },
    ],
  },
} as const;

export const footer = {
  blurb:
    "KnoxHacks is a student-organized hackathon at Knox College in Galesburg, Illinois. Free to attend, open to every major.",
  disclaimer:
    "KnoxHacks is organized by students. It is not an official publication of Knox College, and dates, venues and partners remain subject to college approval until confirmed in writing.",
  columns: [
    {
      title: "Event",
      links: [
        { href: "/about", label: "About" },
        { href: "/tracks", label: "Tracks" },
        { href: "/schedule", label: "Schedule" },
        { href: "/faq", label: "FAQ" },
      ],
    },
    {
      title: "Get involved",
      links: [
        { href: "/register", label: "Register" },
        { href: "/apply", label: "Get updates" },
        { href: "/team", label: "Organizing team" },
        { href: "/sponsors#become-a-sponsor", label: "Become a sponsor" },
        { href: "/contact", label: "Contact" },
      ],
    },
    {
      title: "Policies",
      links: [
        { href: "/code-of-conduct", label: "Code of Conduct" },
        { href: "/rules", label: "Rules & eligibility" },
        { href: "/privacy", label: "Privacy notice" },
        { href: site.instagramUrl, label: "Instagram" },
      ],
    },
  ],
} as const;

export const register = {
  eyebrow: "Registration",
  title: "Save your spot at KnoxHacks 2027.",
  lead: "Free to attend. The form takes about two minutes, and we email your confirmation straight away.",
  note: "Dates and venue are still being confirmed. Registered students get the final details by email first.",
  privacyLine: "We collect only what the event needs.",
  optional: "Optional",
  choose: "Choose one",
  groupAbout: "About you",
  groupExperience: "Experience and interests",
  groupAccess: "Access and support",
  groupAgreements: "Agreements",
  labels: {
    firstName: "First name",
    lastName: "Last name",
    email: "Email address",
    school: "School or university",
    studyLevel: "Level of study",
    major: "Major or field of study",
    gradYear: "Graduation year",
    firstHackathon: "Is this your first hackathon?",
    experience: "Technical experience",
    tracks: "Tracks that interest you",
    teamHelp: "Want help finding a team?",
    accessibility: "Access needs or support requests",
  },
  placeholders: {
    firstName: "Ada",
    lastName: "Lovelace",
    email: "you@knox.edu",
    school: "Knox College",
    major: "Computer Science",
  },
  hints: {
    tracks: "Pick any that interest you. You can change your mind at the event.",
    accessibility:
      "Anything we should know so you can take part — mobility, food, quiet space or captioning. Only the organizers who need it see this.",
  },
  studyLevels: [
    { value: "first-year", label: "First year" },
    { value: "second-year", label: "Second year" },
    { value: "third-year", label: "Third year" },
    { value: "fourth-year", label: "Fourth year" },
    { value: "graduate", label: "Graduate student" },
    { value: "other", label: "Other" },
  ],
  gradYears: [
    { value: "2026", label: "2026" },
    { value: "2027", label: "2027" },
    { value: "2028", label: "2028" },
    { value: "2029", label: "2029" },
    { value: "2030", label: "2030" },
    { value: "2031 or later", label: "2031 or later" },
  ],
  firstHackathonOptions: [
    { value: "yes", label: "Yes" },
    { value: "no", label: "No" },
    { value: "not-sure", label: "Not sure" },
  ],
  experienceOptions: [
    { value: "none", label: "None yet" },
    { value: "some", label: "Some experience" },
    { value: "confident", label: "Confident" },
  ],
  teamHelpOptions: [
    { value: "yes", label: "Yes, help me find a team" },
    { value: "no", label: "No, I have a team or will find one" },
  ],
  consents: {
    conductBefore: "I agree to follow the ",
    conductLink: "Code of Conduct",
    conductAfter: " and the event rules.",
    privacyBefore: "I have read the ",
    privacyLink: "privacy notice",
    privacyAfter: ".",
    photo:
      "KnoxHacks may use photos from the event on its public channels. Leave unticked if you prefer not.",
  },
  button: "Submit registration",
  submitting: "Sending…",
  successTitle: "You're registered.",
  successBody:
    "A confirmation is on its way to your inbox. We'll email the schedule, check-in time and event details as they are confirmed.",
  successEdit:
    "Need to change an answer or withdraw? Reply to the confirmation email or write to knoxhacks@knox.edu.",
  errorIntro: "Check the highlighted fields and try again.",
  errors: {
    firstName: "Enter your first name.",
    lastName: "Enter your last name.",
    email: "That email doesn't look right — check it and try again.",
    school: "Enter your school or university.",
    studyLevel: "Choose your level of study.",
    conduct: "You need to agree to the Code of Conduct to register.",
    privacy: "You need to acknowledge the privacy notice to register.",
  },
  errorCaptcha:
    "Hold on a second — the spam check hasn't finished. Give it a moment and try again.",
  errorRateLimited:
    "Too many attempts from this network. Wait an hour and try again.",
  errorGeneric: "Something went wrong on our end. Try again in a moment.",
} as const;

export const privacy = {
  eyebrow: "Privacy notice",
  title: "What we collect, and why.",
  intro:
    "KnoxHacks is run by students at Knox College. This notice explains what personal data we collect on this site and for registration, who can see it, and how to get it removed.",
  note: "Draft — awaiting approval by the Executive Team. Wording may change before launch.",
  sections: [
    {
      heading: "What we collect",
      body: "Updates list: your email address, where you signed up, a hashed form of your IP address (used only to stop spam), and the time. Registration: your name, email, school, level of study and the optional answers you choose to give — major, graduation year, hackathon experience, tracks of interest, team preference and any access needs you tell us. We never ask for passwords, payment details, home address, government ID or medical records.",
    },
    {
      heading: "Why we collect it",
      body: "To run the event: confirm your place, email you event details, plan teams, workshops and food, and meet access needs. Optional answers help us plan and are never required.",
    },
    {
      heading: "Where it is stored",
      body: "Website forms send your answers over HTTPS to our Cloudflare Worker, which stores them in a Cloudflare D1 database. Registration answers are also copied to a Google Sheet shared only with named organizers. Email delivery runs through Resend.",
    },
    {
      heading: "Who can see it",
      body: "Named organizers only, approved by the Executive Team: the Technology & Registration lead, the registration lead and the reviewers they name. Organizers protect their accounts with two-factor authentication.",
    },
    {
      heading: "How long we keep it",
      body: "Until the retention date set by the Executive Team (proposed: within one year after the event). After that we delete or anonymize the records.",
    },
    {
      heading: "Your choices",
      body: "Optional questions and the photo consent are unticked or empty by default. You can ask to change or delete your data at any time by writing to knoxhacks@knox.edu or replying to your confirmation email. We do not sell data or share it with sponsors without your explicit consent.",
    },
  ],
  contact: "Questions or requests: knoxhacks@knox.edu.",
} as const;
