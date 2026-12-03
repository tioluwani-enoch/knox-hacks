import { contact } from "../content";
import { Reveal } from "./motion";
import { Card, Section, SectionHead } from "./ui";

export function Contact() {
  return (
    <Section id="contact" tone="forest">
      <SectionHead
        eyebrow={contact.eyebrow}
        title={contact.title}
        lead={contact.lead}
      />

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {contact.cards.map((card, index) => (
          <Reveal key={card.label} delay={index * 70} className="h-full">
            <Card
              href={card.href || undefined}
              tone={card.href ? "ink" : "quiet"}
              interactive={Boolean(card.href)}
              className={card.href ? "hover:border-gold/35 hover:bg-ink/60" : ""}
            >
              <p className="text-[0.65rem] font-semibold tracking-[0.2em] uppercase text-gold/80">
                {card.label}
              </p>
              <p className="mt-2 font-display text-lg font-semibold text-cream">
                {card.value}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-sand/85">
                {card.note}
              </p>
              {card.href ? (
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold">
                  Open <span aria-hidden="true">→</span>
                </span>
              ) : null}
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
