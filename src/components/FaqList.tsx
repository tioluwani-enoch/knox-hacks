import { Reveal } from "./motion";

type FaqItem = { readonly q: string; readonly a: string };

/**
 * The one accordion implementation: the full FAQ page and the three-question
 * teaser on the home page both render through this.
 */
export function FaqList({
  items,
  openFirst = false,
}: {
  items: readonly FaqItem[];
  openFirst?: boolean;
}) {
  return (
    <div className="divide-y divide-cream/10 border-y border-cream/10">
      {items.map((item, index) => (
        <Reveal key={item.q} delay={Math.min(index, 6) * 45}>
          <details className="group py-4" open={openFirst && index === 0}>
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-left">
              <span className="text-[0.95rem] font-medium text-cream">
                {item.q}
              </span>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-gold transition-transform duration-200 group-open:rotate-45"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              </svg>
            </summary>
            <p className="mt-2.5 pr-8 text-sm leading-relaxed text-sand/90">
              {item.a}
            </p>
          </details>
        </Reveal>
      ))}
    </div>
  );
}
