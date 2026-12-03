import { home } from "../../content";
import { Reveal } from "../motion";
import { Card, Section, SectionHead } from "../ui";

export function HomeIntro() {
  return (
    <Section size="tight">
      <SectionHead
        eyebrow={home.eyebrow}
        title={home.title}
        lead={home.lead}
        level="h2"
      />

      <div className="mt-12">
        <SectionHead
          eyebrow={home.whatYouDo.eyebrow}
          title={home.whatYouDo.title}
          level="h2"
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {home.whatYouDo.items.map((item, index) => (
            <Reveal key={item.title} delay={index * 70} className="h-full">
              <Card className="hover:border-gold/25">
                <span className="font-display text-xs font-semibold text-purple-light">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-display text-lg font-semibold text-cream">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-sand/90">
                  {item.body}
                </p>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}
