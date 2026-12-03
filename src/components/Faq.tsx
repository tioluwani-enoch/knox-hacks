import { faq } from "../content";
import { FaqList } from "./FaqList";
import { Section, SectionHead, TextLink } from "./ui";

export function Faq() {
  return (
    <Section id="faq" tone="forest">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:h-fit">
          <SectionHead eyebrow={faq.eyebrow} title={faq.title} lead={faq.lead} />
          <TextLink href="/contact" className="mt-6">
            Ask something else
            <span aria-hidden="true">→</span>
          </TextLink>
        </div>

        <FaqList items={faq.items} openFirst />
      </div>
    </Section>
  );
}
