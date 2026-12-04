import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { apply, site } from "../content";
import { Reveal } from "./motion";
import { Container, Eyebrow } from "./ui";

type Status = "idle" | "submitting" | "done" | "invalid" | "captcha" | "error";

/** Subset of the Turnstile API this form uses. */
type TurnstileApi = {
  render: (target: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TURNSTILE_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/** Load Turnstile once per page, even if the form mounts twice. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${TURNSTILE_SRC}"]`,
    );
    const script = existing ?? document.createElement("script");

    script.addEventListener(
      "load",
      () => {
        if (window.turnstile) resolve(window.turnstile);
        else reject(new Error("Turnstile missing after load"));
      },
      { once: true },
    );
    script.addEventListener(
      "error",
      () => reject(new Error("Turnstile failed to load")),
      { once: true },
    );

    if (!existing) {
      script.src = TURNSTILE_SRC;
      script.async = true;
      script.defer = true;
      document.head.append(script);
    }
  });
}

export function Notify({
  headingLevel = "h2",
}: {
  /** "h1" on the dedicated /apply route, "h2" when embedded in the home page. */
  headingLevel?: "h1" | "h2";
}) {
  const Heading = headingLevel;
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  // The success panel replaces the form and takes the widget's mount point with
  // it, so the widget is rendered whenever the form is on screen.
  const showForm = status !== "done";

  useEffect(() => {
    if (!showForm) return;
    let cancelled = false;

    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !widgetRef.current || widgetId.current) return;
        widgetId.current = turnstile.render(widgetRef.current, {
          sitekey: site.turnstileSiteKey,
          action: "notify",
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
      // If Turnstile can't load the form still reports the failure honestly
      // instead of claiming a signup succeeded.
      .catch(() => setStatus("error"));

    return () => {
      cancelled = true;
      // React can unmount this form on a route change. Turnstile keeps its own
      // registry, so the widget has to be removed or it warns about a widget it
      // can no longer find when the next one renders.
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


  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();

    if (!emailPattern.test(value)) {
      setStatus("invalid");
      return;
    }

    if (!token) {
      setStatus("captcha");
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch(site.applyEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, token, company, source: "home" }),
      });

      if (!response.ok) {
        throw new Error(`Notify endpoint responded ${response.status}`);
      }

      setStatus("done");
      setEmail("");
      setCompany("");
      resetChallenge();
    } catch {
      setStatus("error");
      resetChallenge();
    }
  }

  return (
    <section id="apply" className="relative overflow-hidden border-t border-cream/10 py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-purple-deep via-ink to-forest"
      />
      <div aria-hidden="true" className="pines pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 opacity-40" />

      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <Eyebrow>{apply.eyebrow}</Eyebrow>
            <Heading className="mt-4 font-display text-3xl leading-[1.1] font-semibold text-cream sm:text-4xl md:text-[2.9rem]">
              {apply.title}
            </Heading>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-sand sm:text-lg">
              {apply.lead}
            </p>
            <p className="mt-6 text-sm text-sand/70">{apply.footnote}</p>
          </div>

          <Reveal delay={80}>
            <div className="rounded-2xl border border-cream/15 bg-ink/60 p-6 shadow-2xl shadow-black/30 backdrop-blur-sm sm:p-8">
            {status === "done" ? (
              <div role="status" className="py-4">
                <span className="flex size-11 items-center justify-center rounded-full bg-gold/15 text-gold">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M4 12.5l5 5L20 6.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-cream">
                  {apply.successTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-sand">
                  {apply.successBody}
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-5 text-sm font-semibold text-gold hover:text-gold-soft"
                >
                  Add another address
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <label
                  htmlFor="notify-email"
                  className="block text-[0.68rem] font-semibold tracking-[0.18em] uppercase text-sand/80"
                >
                  {apply.fieldLabel}
                </label>
                <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="notify-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder={apply.placeholder}
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (status === "invalid" || status === "error") setStatus("idle");
                    }}
                    aria-describedby="notify-consent"
                    aria-invalid={status === "invalid"}
                    className="w-full rounded-xl border border-cream/20 bg-forest/70 px-4 py-3 text-sm text-cream placeholder:text-sand/40 focus:border-gold/60 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="shrink-0 rounded-xl bg-gold px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {status === "submitting" ? apply.submitting : apply.button}
                  </button>
                </div>

                {/* Turnstile mounts here. Managed mode usually needs no click. */}
                <div ref={widgetRef} className="mt-3 min-h-[65px]" />

                {/* Honeypot: real people never fill this. */}
                <div aria-hidden="true" className="absolute -left-[9999px]">
                  <label htmlFor="notify-company">Company</label>
                  <input
                    id="notify-company"
                    name="company"
                    tabIndex={-1}
                    autoComplete="off"
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                  />
                </div>

                {status === "invalid" ? (
                  <p role="alert" className="mt-3 text-xs text-gold-soft">
                    {apply.errorInvalid}
                  </p>
                ) : null}
                {status === "captcha" ? (
                  <p role="alert" className="mt-3 text-xs text-gold-soft">
                    {apply.errorCaptcha}
                  </p>
                ) : null}
                {status === "error" ? (
                  <p role="alert" className="mt-3 text-xs text-gold-soft">
                    {apply.errorGeneric}
                  </p>
                ) : null}

                <p id="notify-consent" className="mt-4 text-xs leading-relaxed text-sand/70">
                  {apply.consent}
                </p>
              </form>
            )}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
