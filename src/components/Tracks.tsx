import { tracks } from "../content";
import { Reveal } from "./motion";
import { Card, Pill, Section, SectionHead } from "./ui";

export function Tracks() {
  return (
    <Section id="tracks">
      <SectionHead eyebrow={tracks.eyebrow} title={tracks.title} lead={tracks.lead} />

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tracks.items.map((track, index) => (
          <Reveal key={track.id} delay={index * 70} className="h-full">
            <Card className="group relative overflow-hidden hover:border-gold/35 hover:bg-forest">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-12 size-40 rounded-full bg-purple/20 blur-2xl"
              />
              <div className="relative flex items-start justify-between gap-3">
                <span className="font-display text-sm font-semibold text-purple-light">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Pill tone="muted">Coming soon</Pill>
              </div>
              <h3 className="relative mt-4 font-display text-xl font-semibold text-cream">
                {track.name}
              </h3>
              <p className="relative mt-2 text-sm leading-relaxed text-sand/90">
                {track.summary}
              </p>
            </Card>
          </Reveal>
        ))}
      </div>

      <p className="mt-6 max-w-3xl border-l-2 border-gold/40 pl-4 text-sm leading-relaxed text-sand/80">
        {tracks.note}
      </p>
    </Section>
  );
}
