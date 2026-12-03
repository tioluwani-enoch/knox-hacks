import { about } from "../content";
import { Reveal } from "./motion";
import { Card, Section, SectionHead } from "./ui";

export function About() {
  return (
    <Section id="about" tone="forest">
      <SectionHead eyebrow={about.eyebrow} title={about.title} lead={about.lead} />

      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {[about.mission, about.vision].map((card, index) => (
          <Reveal key={card.heading} delay={index * 90} className="h-full">
            <Card tone="ink" padding="lg" interactive={false} className="hover:border-gold/25">
              <h3 className="font-display text-xl font-semibold text-gold-soft">
                {card.heading}
              </h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-sand">
                {card.body}
              </p>
            </Card>
          </Reveal>
        ))}
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-3">
        {about.pillars.map((pillar, index) => (
          <Reveal key={pillar.title} delay={index * 90} className="h-full">
            <Card className="hover:border-gold/25 hover:bg-forest/30">
              <span className="font-display text-sm font-semibold text-purple-light">
                0{index + 1}
              </span>
              <h3 className="mt-3 font-display text-lg font-semibold text-cream">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-sand/90">
                {pillar.body}
              </p>
            </Card>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-12">
        <Card tone="purple" padding="xl" interactive={false}>
          <h3 className="font-display text-lg font-semibold text-cream">
            Who this weekend is for
          </h3>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {about.forWho.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed text-sand">
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-gold"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M4 12.5l5 5L20 6.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </Card>
      </Reveal>
    </Section>
  );
}
