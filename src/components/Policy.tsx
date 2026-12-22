import { codeOfConduct, privacy, rules } from "../content";
import { Reveal } from "./motion";
import { Section, SectionHead } from "./ui";

export function CodeOfConduct() {
  return (
    <Section id="code-of-conduct">
      <div className="max-w-3xl">
        <SectionHead
          eyebrow={codeOfConduct.eyebrow}
          title={codeOfConduct.title}
          lead={codeOfConduct.intro}
        />

        <div className="mt-10 space-y-7">
          {codeOfConduct.sections.map((section, index) => (
            <Reveal key={section.heading} delay={index * 60}>
              <div className="border-l-2 border-purple-light/40 pl-5">
                <h2 className="font-display text-lg font-semibold text-cream">
                  {section.heading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-sand/90">
                  {section.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="mt-10 rounded-xl border border-gold/25 bg-gold/5 p-5 text-sm leading-relaxed text-sand/90">
          {codeOfConduct.note}
        </p>
      </div>
    </Section>
  );
}

export function PrivacyNotice() {
  return (
    <Section id="privacy" tone="purple">
      <div className="max-w-3xl">
        <SectionHead eyebrow={privacy.eyebrow} title={privacy.title} lead={privacy.intro} />

        <div className="mt-10 space-y-7">
          {privacy.sections.map((section, index) => (
            <Reveal key={section.heading} delay={index * 50}>
              <div className="border-l-2 border-purple-light/40 pl-5">
                <h2 className="font-display text-lg font-semibold text-cream">
                  {section.heading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-sand/90">
                  {section.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="mt-8 text-sm leading-relaxed text-sand/80">{privacy.contact}</p>

        <p className="mt-8 rounded-xl border border-gold/25 bg-gold/5 p-5 text-sm leading-relaxed text-sand/90">
          {privacy.note}
        </p>
      </div>
    </Section>
  );
}

export function Rules() {
  return (
    <Section id="rules" tone="forest">
      <div className="max-w-3xl">
        <SectionHead eyebrow={rules.eyebrow} title={rules.title} lead={rules.intro} />

        <dl className="mt-10 divide-y divide-cream/10 border-y border-cream/10">
          {rules.items.map((item, index) => (
            <Reveal
              key={item.term}
              delay={Math.min(index, 6) * 40}
              className="grid gap-1.5 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6"
            >
              <dt className="text-sm font-semibold text-cream">{item.term}</dt>
              <dd className="text-sm leading-relaxed text-sand/90">
                {item.detail}
              </dd>
            </Reveal>
          ))}
        </dl>

        <h2 className="mt-12 font-display text-xl font-semibold text-cream">
          {rules.judging.title}
        </h2>
        <Reveal>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {rules.judging.criteria.map((criterion) => (
              <li
                key={criterion.name}
                className="rounded-xl border border-cream/10 bg-ink/40 p-4"
              >
                <p className="text-sm font-semibold text-gold-soft">
                  {criterion.name}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-sand/85">
                  {criterion.detail}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>

        <p className="mt-8 text-sm leading-relaxed text-sand/75">{rules.note}</p>
      </div>
    </Section>
  );
}
