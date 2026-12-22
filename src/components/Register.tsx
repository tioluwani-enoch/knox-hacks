import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { register as copy, site, tracks } from "../content";
import { loadTurnstile } from "../lib/turnstile";
import { Reveal } from "./motion";
import { SiteLink } from "./SiteLink";
import { Section, SectionHead } from "./ui";

type Status = "idle" | "submitting" | "done" | "invalid" | "captcha" | "error";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface Values {
  firstName: string;
  lastName: string;
  email: string;
  school: string;
  studyLevel: string;
  major: string;
  gradYear: string;
  firstHackathon: string;
  experience: string;
  tracks: string[];
  teamHelp: string;
  accessibility: string;
  conduct: boolean;
  privacy: boolean;
  photo: boolean;
  /** Honeypot: real people never fill this. */
  company: string;
}

const initialValues: Values = {
  firstName: "",
  lastName: "",
  email: "",
  school: "",
  studyLevel: "",
  major: "",
  gradYear: "",
  firstHackathon: "",
  experience: "",
  tracks: [],
  teamHelp: "",
  accessibility: "",
  conduct: false,
  privacy: false,
  photo: false,
  company: "",
};

type RequiredKey =
  | "firstName"
  | "lastName"
  | "email"
  | "school"
  | "studyLevel"
  | "conduct"
  | "privacy";

const FIELD_IDS: Record<RequiredKey, string> = {
  firstName: "reg-first-name",
  lastName: "reg-last-name",
  email: "reg-email",
  school: "reg-school",
  studyLevel: "reg-study-level",
  conduct: "reg-conduct",
  privacy: "reg-privacy",
};

const FIELD_ORDER: RequiredKey[] = [
  "firstName",
  "lastName",
  "email",
  "school",
  "studyLevel",
  "conduct",
  "privacy",
];

function validate(values: Values): Partial<Record<RequiredKey, string>> {
  const errors: Partial<Record<RequiredKey, string>> = {};
  if (!values.firstName.trim()) errors.firstName = copy.errors.firstName;
  if (!values.lastName.trim()) errors.lastName = copy.errors.lastName;
  if (!emailPattern.test(values.email.trim())) errors.email = copy.errors.email;
  if (!values.school.trim()) errors.school = copy.errors.school;
  if (!values.studyLevel) errors.studyLevel = copy.errors.studyLevel;
  if (!values.conduct) errors.conduct = copy.errors.conduct;
  if (!values.privacy) errors.privacy = copy.errors.privacy;
  return errors;
}

function inputClass(invalid: boolean): string {
  return `mt-2 w-full rounded-xl border ${
    invalid ? "border-red-400" : "border-cream/20"
  } bg-forest/70 px-4 py-3 text-sm text-cream placeholder:text-sand/45 focus:border-gold/60 focus:outline-none`;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs text-gold-soft">
      {message}
    </p>
  );
}

function OptionalTag() {
  return <span className="ml-2 text-xs font-normal text-sand/70">{copy.optional}</span>;
}

export function Register() {
  const [values, setValues] = useState<Values>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<RequiredKey, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [errorText, setErrorText] = useState("");
  const [token, setToken] = useState("");
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const showForm = status !== "done";

  useEffect(() => {
    if (!showForm) return;
    let cancelled = false;

    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !widgetRef.current || widgetId.current) return;
        widgetId.current = turnstile.render(widgetRef.current, {
          sitekey: site.turnstileSiteKey,
          action: "register",
          theme: "dark",
          callback: (value: string) => {
            setToken(value);
            setStatus((current) =>
              current === "captcha" || current === "error" ? "idle" : current,
            );
          },
          "expired-callback": () => setToken(""),
          "error-callback": () => setToken(""),
        });
      })
      .catch(() => setStatus("error"));

    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
      }
      widgetId.current = null;
    };
  }, [showForm]);

  /** Tokens are single-use, so every attempt needs a fresh challenge. */
  function resetChallenge() {
    setToken("");
    if (widgetId.current && window.turnstile) {
      window.turnstile.reset(widgetId.current);
    }
  }

  function update<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key as RequiredKey];
      return next;
    });
    if (status === "invalid" || status === "error" || status === "captcha") {
      setStatus("idle");
      setErrorText("");
    }
  }

  function toggleTrack(id: string) {
    setValues((current) => ({
      ...current,
      tracks: current.tracks.includes(id)
        ? current.tracks.filter((item) => item !== id)
        : [...current.tracks, id],
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setStatus("invalid");
      const first = FIELD_ORDER.find((key) => found[key]);
      if (first) document.getElementById(FIELD_IDS[first])?.focus();
      return;
    }

    if (!token) {
      setStatus("captcha");
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch(site.registerEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: values.firstName.trim(),
          last_name: values.lastName.trim(),
          email: values.email.trim(),
          school: values.school.trim(),
          study_level: values.studyLevel,
          major: values.major.trim(),
          grad_year: values.gradYear,
          first_hackathon: values.firstHackathon,
          experience: values.experience,
          tracks: values.tracks,
          team_help: values.teamHelp,
          accessibility: values.accessibility.trim(),
          conduct_agreed: values.conduct,
          privacy_agreed: values.privacy,
          photo_consent: values.photo,
          source: "register",
          token,
          company: values.company,
        }),
      });

      if (response.status === 429) {
        setErrorText(copy.errorRateLimited);
        setStatus("error");
        resetChallenge();
        return;
      }

      if (!response.ok) {
        throw new Error(`Register endpoint responded ${response.status}`);
      }

      setStatus("done");
      setValues((current) => ({ ...current, accessibility: "" }));
      resetChallenge();
    } catch {
      setErrorText(copy.errorGeneric);
      setStatus("error");
      resetChallenge();
    }
  }

  return (
    <Section id="register">
      <div className="max-w-3xl">
        <div className="mb-10">
          <SectionHead eyebrow={copy.eyebrow} title={copy.title} lead={copy.lead} />
        </div>

        <p className="max-w-2xl text-sm leading-relaxed text-sand/80">{copy.note}</p>

        <Reveal className="mt-8">
          <div className="rounded-2xl border border-cream/15 bg-ink/60 p-6 shadow-2xl shadow-black/30 backdrop-blur-sm sm:p-8">
            {status === "done" ? (
              <div role="status" className="py-4">
                <span className="flex size-11 items-center justify-center rounded-full bg-gold/15 text-gold">
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="size-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                  >
                    <path d="M4 12.5l5 5L20 6.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <h2 className="mt-4 font-display text-2xl font-semibold text-cream">
                  {copy.successTitle}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-sand">{copy.successBody}</p>
                <p className="mt-3 text-sm leading-relaxed text-sand/85">{copy.successEdit}</p>
                <div className="mt-5 flex flex-wrap gap-4">
                  <SiteLink
                    href="/schedule"
                    className="text-sm font-semibold text-gold hover:text-gold-soft"
                  >
                    See the schedule
                  </SiteLink>
                  <SiteLink
                    href="/"
                    className="text-sm font-semibold text-gold hover:text-gold-soft"
                  >
                    Back to the start
                  </SiteLink>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h2 className="font-display text-lg font-semibold text-cream">
                  {copy.groupAbout}
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-first-name" className="block text-sm font-medium text-cream">
                      {copy.labels.firstName}
                    </label>
                    <input
                      id="reg-first-name"
                      name="first_name"
                      type="text"
                      autoComplete="given-name"
                      required
                      maxLength={80}
                      placeholder={copy.placeholders.firstName}
                      value={values.firstName}
                      onChange={(event) => update("firstName", event.target.value)}
                      aria-invalid={Boolean(errors.firstName)}
                      aria-describedby={errors.firstName ? "reg-first-name-error" : undefined}
                      className={inputClass(Boolean(errors.firstName))}
                    />
                    <FieldError id="reg-first-name-error" message={errors.firstName} />
                  </div>

                  <div>
                    <label htmlFor="reg-last-name" className="block text-sm font-medium text-cream">
                      {copy.labels.lastName}
                    </label>
                    <input
                      id="reg-last-name"
                      name="last_name"
                      type="text"
                      autoComplete="family-name"
                      required
                      maxLength={80}
                      placeholder={copy.placeholders.lastName}
                      value={values.lastName}
                      onChange={(event) => update("lastName", event.target.value)}
                      aria-invalid={Boolean(errors.lastName)}
                      aria-describedby={errors.lastName ? "reg-last-name-error" : undefined}
                      className={inputClass(Boolean(errors.lastName))}
                    />
                    <FieldError id="reg-last-name-error" message={errors.lastName} />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="reg-email" className="block text-sm font-medium text-cream">
                      {copy.labels.email}
                    </label>
                    <input
                      id="reg-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      maxLength={254}
                      placeholder={copy.placeholders.email}
                      value={values.email}
                      onChange={(event) => update("email", event.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "reg-email-error" : undefined}
                      className={inputClass(Boolean(errors.email))}
                    />
                    <FieldError id="reg-email-error" message={errors.email} />
                  </div>

                  <div>
                    <label htmlFor="reg-school" className="block text-sm font-medium text-cream">
                      {copy.labels.school}
                    </label>
                    <input
                      id="reg-school"
                      name="school"
                      type="text"
                      autoComplete="organization"
                      required
                      maxLength={120}
                      placeholder={copy.placeholders.school}
                      value={values.school}
                      onChange={(event) => update("school", event.target.value)}
                      aria-invalid={Boolean(errors.school)}
                      aria-describedby={errors.school ? "reg-school-error" : undefined}
                      className={inputClass(Boolean(errors.school))}
                    />
                    <FieldError id="reg-school-error" message={errors.school} />
                  </div>

                  <div>
                    <label htmlFor="reg-study-level" className="block text-sm font-medium text-cream">
                      {copy.labels.studyLevel}
                    </label>
                    <select
                      id="reg-study-level"
                      name="study_level"
                      required
                      value={values.studyLevel}
                      onChange={(event) => update("studyLevel", event.target.value)}
                      aria-invalid={Boolean(errors.studyLevel)}
                      aria-describedby={errors.studyLevel ? "reg-study-level-error" : undefined}
                      className={inputClass(Boolean(errors.studyLevel))}
                    >
                      <option value="">{copy.choose}</option>
                      {copy.studyLevels.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <FieldError id="reg-study-level-error" message={errors.studyLevel} />
                  </div>

                  <div>
                    <label htmlFor="reg-major" className="block text-sm font-medium text-cream">
                      {copy.labels.major}
                      <OptionalTag />
                    </label>
                    <input
                      id="reg-major"
                      name="major"
                      type="text"
                      maxLength={120}
                      placeholder={copy.placeholders.major}
                      value={values.major}
                      onChange={(event) => update("major", event.target.value)}
                      className={inputClass(false)}
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-grad-year" className="block text-sm font-medium text-cream">
                      {copy.labels.gradYear}
                      <OptionalTag />
                    </label>
                    <select
                      id="reg-grad-year"
                      name="grad_year"
                      value={values.gradYear}
                      onChange={(event) => update("gradYear", event.target.value)}
                      className={inputClass(false)}
                    >
                      <option value="">{copy.optional}</option>
                      {copy.gradYears.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <h2 className="mt-10 font-display text-lg font-semibold text-cream">
                  {copy.groupExperience}
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-first-hackathon"
                      className="block text-sm font-medium text-cream"
                    >
                      {copy.labels.firstHackathon}
                      <OptionalTag />
                    </label>
                    <select
                      id="reg-first-hackathon"
                      name="first_hackathon"
                      value={values.firstHackathon}
                      onChange={(event) => update("firstHackathon", event.target.value)}
                      className={inputClass(false)}
                    >
                      <option value="">{copy.optional}</option>
                      {copy.firstHackathonOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="reg-experience" className="block text-sm font-medium text-cream">
                      {copy.labels.experience}
                      <OptionalTag />
                    </label>
                    <select
                      id="reg-experience"
                      name="experience"
                      value={values.experience}
                      onChange={(event) => update("experience", event.target.value)}
                      className={inputClass(false)}
                    >
                      <option value="">{copy.optional}</option>
                      {copy.experienceOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="reg-team-help" className="block text-sm font-medium text-cream">
                      {copy.labels.teamHelp}
                      <OptionalTag />
                    </label>
                    <select
                      id="reg-team-help"
                      name="team_help"
                      value={values.teamHelp}
                      onChange={(event) => update("teamHelp", event.target.value)}
                      className={inputClass(false)}
                    >
                      <option value="">{copy.optional}</option>
                      {copy.teamHelpOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <fieldset className="mt-5" aria-describedby="reg-tracks-hint">
                  <legend className="text-sm font-medium text-cream">
                    {copy.labels.tracks}
                    <OptionalTag />
                  </legend>
                  <p id="reg-tracks-hint" className="mt-1 text-xs leading-relaxed text-sand/75">
                    {copy.hints.tracks}
                  </p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {tracks.items.map((track) => (
                      <label
                        key={track.id}
                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-cream/15 bg-forest/40 px-3 py-2.5 text-sm text-sand transition-colors hover:border-cream/30"
                      >
                        <input
                          type="checkbox"
                          name="tracks"
                          value={track.id}
                          checked={values.tracks.includes(track.id)}
                          onChange={() => toggleTrack(track.id)}
                          className="mt-0.5 size-4 accent-gold"
                        />
                        <span>{track.name}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <h2 className="mt-10 font-display text-lg font-semibold text-cream">
                  {copy.groupAccess}
                </h2>
                <div className="mt-4">
                  <label
                    htmlFor="reg-accessibility"
                    className="block text-sm font-medium text-cream"
                  >
                    {copy.labels.accessibility}
                    <OptionalTag />
                  </label>
                  <textarea
                    id="reg-accessibility"
                    name="accessibility"
                    rows={3}
                    maxLength={1000}
                    aria-describedby="reg-accessibility-hint"
                    value={values.accessibility}
                    onChange={(event) => update("accessibility", event.target.value)}
                    className={inputClass(false)}
                  />
                  <p id="reg-accessibility-hint" className="mt-1.5 text-xs leading-relaxed text-sand/75">
                    {copy.hints.accessibility}
                  </p>
                </div>

                <h2 className="mt-10 font-display text-lg font-semibold text-cream">
                  {copy.groupAgreements}
                </h2>
                <div className="mt-4 space-y-3">
                  <div>
                    <label htmlFor="reg-conduct" className="flex items-start gap-3 text-sm leading-relaxed text-sand">
                      <input
                        id="reg-conduct"
                        name="conduct"
                        type="checkbox"
                        checked={values.conduct}
                        onChange={(event) => update("conduct", event.target.checked)}
                        aria-invalid={Boolean(errors.conduct)}
                        aria-describedby={errors.conduct ? "reg-conduct-error" : undefined}
                        className="mt-0.5 size-4 shrink-0 accent-gold"
                      />
                      <span>
                        {copy.consents.conductBefore}
                        <SiteLink
                          href="/code-of-conduct"
                          className="text-gold underline underline-offset-2 hover:text-gold-soft"
                        >
                          {copy.consents.conductLink}
                        </SiteLink>
                        {copy.consents.conductAfter}
                      </span>
                    </label>
                    <FieldError id="reg-conduct-error" message={errors.conduct} />
                  </div>

                  <div>
                    <label htmlFor="reg-privacy" className="flex items-start gap-3 text-sm leading-relaxed text-sand">
                      <input
                        id="reg-privacy"
                        name="privacy"
                        type="checkbox"
                        checked={values.privacy}
                        onChange={(event) => update("privacy", event.target.checked)}
                        aria-invalid={Boolean(errors.privacy)}
                        aria-describedby={errors.privacy ? "reg-privacy-error" : undefined}
                        className="mt-0.5 size-4 shrink-0 accent-gold"
                      />
                      <span>
                        {copy.consents.privacyBefore}
                        <SiteLink
                          href="/privacy"
                          className="text-gold underline underline-offset-2 hover:text-gold-soft"
                        >
                          {copy.consents.privacyLink}
                        </SiteLink>
                        {copy.consents.privacyAfter}
                      </span>
                    </label>
                    <FieldError id="reg-privacy-error" message={errors.privacy} />
                  </div>

                  <label htmlFor="reg-photo" className="flex items-start gap-3 text-sm leading-relaxed text-sand">
                    <input
                      id="reg-photo"
                      name="photo"
                      type="checkbox"
                      checked={values.photo}
                      onChange={(event) => update("photo", event.target.checked)}
                      className="mt-0.5 size-4 shrink-0 accent-gold"
                    />
                    <span>
                      <span className="font-medium text-cream">{copy.optional}:</span>{" "}
                      {copy.consents.photo}
                    </span>
                  </label>
                </div>

                {/* Turnstile mounts here. Managed mode usually needs no click. */}
                <div ref={widgetRef} className="mt-5 min-h-[65px]" />

                {/* Honeypot: real people never fill this. */}
                <div aria-hidden="true" className="absolute -left-[9999px]">
                  <label htmlFor="reg-company">Company</label>
                  <input
                    id="reg-company"
                    name="company"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.company}
                    onChange={(event) => update("company", event.target.value)}
                  />
                </div>

                {status === "invalid" ? (
                  <p role="alert" className="mt-4 text-xs text-gold-soft">
                    {copy.errorIntro}
                  </p>
                ) : null}
                {status === "captcha" ? (
                  <p role="alert" className="mt-4 text-xs text-gold-soft">
                    {copy.errorCaptcha}
                  </p>
                ) : null}
                {status === "error" ? (
                  <p role="alert" className="mt-4 text-xs text-gold-soft">
                    {errorText || copy.errorGeneric}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="mt-6 w-full rounded-full bg-gold px-6 py-3 text-sm font-semibold text-ink transition-all hover:-translate-y-0.5 hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                >
                  {status === "submitting" ? copy.submitting : copy.button}
                </button>

                <p className="mt-4 text-xs leading-relaxed text-sand/70">
                  {copy.privacyLine} <SiteLink href="/privacy" className="text-gold underline underline-offset-2 hover:text-gold-soft">Read the privacy notice.</SiteLink>
                </p>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
