import { sponsors } from "../content";
import { Reveal } from "./motion";
import { Card, Section, SectionHead, TextLink } from "./ui";

export function Sponsors() {
  return (
    <Section id="sponsors" tone="forest">
      <SectionHead
        eyebrow={sponsors.eyebrow}
        title={sponsors.title}
        lead={sponsors.lead}
      />

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {sponsors.current.map((supporter, index) => (
          <Reveal key={supporter.name} delay={index * 90} className="md:col-span-2">
            <Card tone="deeper" className="hover:border-gold/25">
              <p className="text-[0.65rem] font-semibold tracking-[0.2em] uppercase text-gold/80">
                {supporter.kind}
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold text-cream">
                {supporter.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-sand/90">
                {supporter.detail}
              </p>
            </Card>
          </Reveal>
        ))}

        <Reveal delay={120} className="h-full">
          <Card tone="dashed" className="justify-center hover:border-gold/40">
            <p className="font-display text-lg font-semibold text-cream">
              Your name here
            </p>
            <p className="mt-2 text-sm leading-relaxed text-sand/80">
              Track prizes, meals, coffee, swag or in-kind tools.
            </p>
            <TextLink href="/sponsors#become-a-sponsor" className="mt-4">
              Sponsorship options
              <span aria-hidden="true">→</span>
            </TextLink>
          </Card>
        </Reveal>
      </div>

      <p className="mt-6 max-w-3xl border-l-2 border-gold/40 pl-4 text-sm leading-relaxed text-sand/80">
        {sponsors.note}
      </p>
    </Section>
  );
}
