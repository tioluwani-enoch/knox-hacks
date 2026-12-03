import { becomeSponsor, site } from "../content";
import { Reveal } from "./motion";
import { Button, Card, Pill, Section, SectionHead } from "./ui";

export function BecomeSponsor() {
  return (
    <Section id="become-a-sponsor">
      <div className="grid gap-12 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
        <div>
          <SectionHead
            eyebrow={becomeSponsor.eyebrow}
            title={becomeSponsor.title}
            lead={becomeSponsor.lead}
            level="h2"
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {becomeSponsor.reasons.map((reason, index) => (
              <Reveal key={reason.title} delay={index * 70} className="h-full">
                <Card padding="sm" className="hover:border-gold/25">
                  <span className="font-display text-xs font-semibold text-purple-light">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 font-display text-base font-semibold text-cream">
                    {reason.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-sand/90">
                    {reason.body}
                  </p>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={100} className="h-fit">
          <div className="rounded-2xl border border-purple-light/30 bg-purple-deep/60 p-7 shadow-xl shadow-purple-deep/30 sm:p-8">
            <Pill tone="purple">For companies & alumni</Pill>
            <h3 className="mt-5 font-display text-2xl font-semibold text-cream">
              Sponsorship package
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-sand">
              {becomeSponsor.note}
            </p>

            <ul className="mt-6 space-y-3 text-sm text-sand">
              {[
                "Funding, in-kind tools or prizes",
                "Track sponsorship with named prize",
                "Judges, mentors and workshop speakers",
                "Recruiting access to participants",
              ].map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" />
                  {item}
                </li>
              ))}
            </ul>

            <Button href={becomeSponsor.cta.href} className="mt-7 w-full">
              {becomeSponsor.cta.label}
            </Button>
            <p className="mt-4 text-xs leading-relaxed text-sand/70">
              {becomeSponsor.fine}
            </p>
            <p className="mt-4 text-xs text-sand/60">{site.domain}</p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
