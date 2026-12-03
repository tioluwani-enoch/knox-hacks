import { schedule } from "../content";
import { Reveal } from "./motion";
import { Card, Section, SectionHead } from "./ui";

export function Schedule() {
  return (
    <Section id="schedule" tone="forest">
      <SectionHead
        eyebrow={schedule.eyebrow}
        title={schedule.title}
        lead={schedule.lead}
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {schedule.days.map((day, index) => (
          <Reveal key={day.day} delay={index * 110} className="h-full">
            <Card tone="deeper" className="hover:border-gold/25" padding="lg">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-cream/10 pb-4">
                <h3 className="font-display text-2xl font-semibold text-cream">
                  {day.day}
                </h3>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-gold/80">
                  {day.label}
                </p>
              </div>

              <ol className="mt-5">
                {day.items.map((item) => (
                  <li
                    key={`${item.time}-${item.title}`}
                    className="grid grid-cols-[4.6rem_1fr] gap-4 border-b border-cream/5 py-3 last:border-0"
                  >
                    <span className="pt-0.5 font-mono text-[0.7rem] tracking-tight text-gold/90">
                      {item.time}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-cream">{item.title}</p>
                      {item.detail ? (
                        <p className="mt-1 text-xs leading-relaxed text-sand/75">
                          {item.detail}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          </Reveal>
        ))}
      </div>

      <p className="mt-6 max-w-3xl border-l-2 border-gold/40 pl-4 text-sm leading-relaxed text-sand/80">
        {schedule.note}
      </p>
    </Section>
  );
}
