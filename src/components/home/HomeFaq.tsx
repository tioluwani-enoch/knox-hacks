import { faq, home } from "../../content";
import { FaqList } from "../FaqList";
import { Reveal } from "../motion";
import { Section, SectionHead, TextLink } from "../ui";

export function HomeFaq() {
  return (
    <Section size="tight">
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <SectionHead
            eyebrow={home.faqTeaser.eyebrow}
            title={home.faqTeaser.title}
            level="h2"
          />
          <TextLink href={home.faqTeaser.cta.href} className="mt-6">
            {home.faqTeaser.cta.label}
            <span aria-hidden="true">→</span>
          </TextLink>
        </div>

        <Reveal>
          <FaqList items={faq.items.slice(0, 3)} />
        </Reveal>
      </div>
    </Section>
  );
}
