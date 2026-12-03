import { home, tracks } from "../../content";
import { Reveal } from "../motion";
import { Button, Card, Pill, Section, SectionHead } from "../ui";

export function HomeTracks() {
  return (
    <Section size="tight">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHead
          eyebrow={home.tracksPreview.eyebrow}
          title={home.tracksPreview.title}
          lead={home.tracksPreview.lead}
          level="h2"
          className="max-w-2xl"
        />
        <Button href={home.tracksPreview.cta.href} variant="secondary">
          {home.tracksPreview.cta.label}
          <span aria-hidden="true">→</span>
        </Button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tracks.items.slice(0, 3).map((track, index) => (
          <Reveal key={track.id} delay={index * 70} className="h-full">
            <Card href="/tracks" className="hover:border-gold/35 hover:bg-forest">
              <div className="flex items-start justify-between gap-3">
                <span className="font-display text-sm font-semibold text-purple-light">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Pill tone="muted">Coming soon</Pill>
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-cream">
                {track.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-sand/90">
                {track.summary}
              </p>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
