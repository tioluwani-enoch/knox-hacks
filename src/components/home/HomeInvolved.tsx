import { home } from "../../content";
import { Reveal } from "../motion";
import { Card, Section, SectionHead, TextLink } from "../ui";

export function HomeInvolved() {
  return (
    <Section tone="purple" size="tight">
      <SectionHead
        eyebrow={home.involved.eyebrow}
        title={home.involved.title}
        level="h2"
      />

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {home.involved.items.map((item, index) => (
          <Reveal key={item.title} delay={index * 80} className="h-full">
            <Card tone="ink" className="hover:border-gold/25">
              <h3 className="font-display text-lg font-semibold text-cream">
                {item.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-sand/90">
                {item.body}
              </p>
              <TextLink href={item.cta.href} className="mt-4">
                {item.cta.label}
                <span aria-hidden="true">→</span>
              </TextLink>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
