import { useEffect, useRef } from "react";
import { hero, site, ticker } from "../content";
import { Fireflies, Ticker } from "./motion";
import { Button, Container } from "./ui";

export function Hero() {
  const artRef = useRef<HTMLDivElement>(null);

  // Slow parallax on the illustration. Skipped entirely for reduced motion.
  useEffect(() => {
    const node = artRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      node.style.transform = `translate3d(0, ${window.scrollY * 0.16}px, 0) scale(1.06)`;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      id="top"
      className="hero-shell relative isolate flex flex-col overflow-hidden"
    >
      {/* Illustration: generated placeholder until Marketing's brand art lands. */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div ref={artRef} className="absolute inset-0 will-change-transform">
          <img
            src="/fox-hero.jpg"
            alt={hero.imageAlt}
            className="size-full object-cover object-[70%_center] opacity-70"
            fetchPriority="high"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/60" />
        <div className="absolute inset-0 bg-purple-deep/15 mix-blend-multiply" />
        <Fireflies />
      </div>

      <Container className="relative flex flex-1 flex-col pt-12 pb-10 sm:pt-16 sm:pb-12">
        <div className="flex flex-1 items-center">
          <div className="w-full max-w-2xl">
          <p
            className="rise text-[0.72rem] font-semibold uppercase tracking-[0.28em] text-gold"
            style={{ animationDelay: "80ms" }}
          >
            {hero.eyebrow}
          </p>

          {/* Two staggered lines rather than one block — the type arrives in beats. */}
          <h1 className="mt-4 font-display text-[clamp(2.5rem,6.4vw,4.4rem)] leading-[1.02] font-semibold text-cream">
            <span className="rise block" style={{ animationDelay: "140ms" }}>
              Build something
            </span>
            <span className="rise block" style={{ animationDelay: "240ms" }}>
              real in{" "}
              <span className="relative inline-block text-gold-soft">
                24 hours
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 12"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1 left-0 h-2.5 w-full text-purple-light/70"
                >
                  <path
                    d="M2 9c40-6 88-8 216-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="underline-draw"
                  />
                </svg>
              </span>
              .
            </span>
          </h1>

          <p
            className="rise mt-6 max-w-xl text-base leading-relaxed text-sand sm:text-lg"
            style={{ animationDelay: "240ms" }}
          >
            {hero.lead}
          </p>

          <div
            className="rise mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-cream/85"
            style={{ animationDelay: "320ms" }}
          >
            <span className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 text-gold" fill="none" stroke="currentColor" strokeWidth="1.7">
                <rect x="3" y="5" width="18" height="16" rx="2.5" />
                <path d="M3 10h18M8 3v4M16 3v4" strokeLinecap="round" />
              </svg>
              {site.dates}
            </span>
            <span aria-hidden="true" className="hidden h-4 w-px bg-cream/20 sm:block" />
            <span className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 text-gold" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z" strokeLinejoin="round" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              {site.location}
            </span>
          </div>

          <div
            className="rise mt-9 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "400ms" }}
          >
            <Button href={hero.primaryCta.href}>{hero.primaryCta.label}</Button>
            <Button href={hero.secondaryCta.href} variant="secondary">
              {hero.secondaryCta.label}
            </Button>
          </div>
        </div>

        </div>

        <dl
          className="rise mt-10 grid grid-cols-2 gap-y-8 border-t border-cream/10 pt-8 md:grid-cols-4 md:divide-x md:divide-cream/10"
          style={{ animationDelay: "480ms" }}
        >
          {hero.stats.map((stat) => (
            <div key={stat.label} className="group md:px-6 md:first:pl-0">
              <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-sand/70">
                {stat.label}
              </dt>
              <dd className="stat-glow mt-1.5 font-display text-3xl font-semibold text-cream sm:text-4xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </Container>

      <Ticker items={ticker} />
    </section>
  );
}
