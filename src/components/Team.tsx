import { team } from "../content";
import { Reveal } from "./motion";
import { Card, Monogram, Section, SectionHead } from "./ui";

export function Team() {
  return (
    <Section id="team">
      <SectionHead eyebrow={team.eyebrow} title={team.title} lead={team.lead} />

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {team.groups.map((group, index) => (
          <Reveal key={group.name} delay={index * 70} className="h-full">
            <Card className="hover:border-gold/25">
              <Monogram label={group.name} />
              <h3 className="mt-4 font-display text-lg leading-snug font-semibold text-cream">
                {group.name}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-sand/90">
                {group.blurb}
              </p>
              <p className="mt-5 border-t border-cream/10 pt-4 text-xs leading-relaxed text-gold/80">
                <span className="font-semibold tracking-[0.12em] uppercase">
                  Working on:
                </span>{" "}
                {group.working}
              </p>
            </Card>
          </Reveal>
        ))}
      </div>

      <p className="mt-6 max-w-3xl border-l-2 border-gold/40 pl-4 text-sm leading-relaxed text-sand/80">
        {team.note}
      </p>
    </Section>
  );
}
