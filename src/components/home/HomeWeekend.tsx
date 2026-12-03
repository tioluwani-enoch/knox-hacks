import { home } from "../../content";
import { Reveal } from "../motion";
import { Section, SectionHead, TextLink } from "../ui";

export function HomeWeekend() {
  return (
    <Section tone="forest" size="tight">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
        <SectionHead
          eyebrow={home.weekend.eyebrow}
          title={home.weekend.title}
          lead={home.weekend.lead}
          level="h2"
        />

        <Reveal>
          <ol className="relative">
            {home.weekend.items.map((item, index) => (
              <li key={item.time} className="relative flex gap-5 pb-7 last:pb-0">
                <div className="flex flex-col items-center">
                  <span className="mt-1 flex size-2.5 shrink-0 rounded-full bg-gold ring-4 ring-gold/15" />
                  {index < home.weekend.items.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="mt-2 w-px flex-1 bg-gradient-to-b from-gold/40 to-cream/5"
                    />
                  ) : null}
                </div>
                <div className="-mt-1">
                  <p className="font-mono text-[0.7rem] tracking-tight text-gold/90">
                    {item.time}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-cream/90">
                    {item.label}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <TextLink href={home.weekend.cta.href} className="mt-6">
            {home.weekend.cta.label}
            <span aria-hidden="true">→</span>
          </TextLink>
        </Reveal>
      </div>
    </Section>
  );
}
