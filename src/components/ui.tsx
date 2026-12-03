import type { ReactNode } from "react";
import { Reveal } from "./motion";
import { SiteLink } from "./SiteLink";

export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>
      {children}
    </div>
  );
}

/**
 * A page section: the top rule, vertical rhythm, optional background tone and
 * the container, in one place. The hero and the notify band are bespoke and
 * deliberately do not use this.
 */
export function Section({
  id,
  tone = "ink",
  size = "default",
  className = "",
  children,
}: {
  id?: string;
  tone?: "ink" | "forest" | "purple";
  size?: "default" | "tight";
  className?: string;
  children: ReactNode;
}) {
  const tones = {
    ink: "",
    forest: "bg-forest/40",
    purple: "bg-purple-deep/40",
  } as const;

  const sizes = {
    default: "py-20 sm:py-28",
    tight: "py-16 sm:py-20",
  } as const;

  return (
    <section
      id={id}
      className={`border-t border-cream/10 ${sizes[size]} ${tones[tone]} ${className}`}
    >
      <Container>{children}</Container>
    </section>
  );
}

const PADDING = {
  sm: "p-5",
  md: "p-6",
  lg: "p-7 sm:p-8",
  xl: "p-7 sm:p-9",
} as const;

const TONE = {
  forest: "border-cream/10 bg-forest/40",
  ink: "border-cream/10 bg-ink/40",
  deeper: "border-cream/10 bg-ink/50",
  quiet: "border-cream/10 bg-ink/25",
  dashed: "border-dashed border-cream/20",
  purple: "border-purple-light/25 bg-purple-deep/50",
} as const;

/**
 * The standard card shell. Pass `href` to make the whole card a link;
 * hover styling is layered on through `className` so call sites stay explicit
 * about what they add rather than fighting a base they cannot see.
 */
export function Card({
  children,
  tone = "forest",
  padding = "md",
  interactive = true,
  href,
  className = "",
}: {
  children: ReactNode;
  tone?: keyof typeof TONE;
  padding?: keyof typeof PADDING;
  interactive?: boolean;
  href?: string;
  className?: string;
}) {
  const classes = [
    "flex h-full flex-col rounded-2xl border",
    PADDING[padding],
    TONE[tone],
    interactive ? "card-hover" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    return (
      <SiteLink href={href} className={classes}>
        {children}
      </SiteLink>
    );
  }

  return <div className={classes}>{children}</div>;
}

const BUTTON_SIZE = {
  md: "px-6 py-3",
  sm: "px-4 py-2",
} as const;

const BUTTON_VARIANT = {
  primary:
    "bg-gold text-ink hover:-translate-y-0.5 hover:bg-gold-soft hover:shadow-lg hover:shadow-gold/20",
  secondary:
    "border border-cream/25 text-cream hover:-translate-y-0.5 hover:border-cream/50 hover:bg-cream/5",
} as const;

/** Every call to action on the site resolves to one of two shapes. */
export function Button({
  href,
  children,
  variant = "primary",
  size = "md",
  className = "",
  onClick,
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof BUTTON_VARIANT;
  size?: keyof typeof BUTTON_SIZE;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <SiteLink
      href={href}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition-all ${BUTTON_SIZE[size]} ${BUTTON_VARIANT[variant]} ${className}`}
    >
      {children}
    </SiteLink>
  );
}

/** Inline "go somewhere" link with the arrow, used inside cards and sections. */
export function TextLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <SiteLink
      href={href}
      className={`inline-flex items-center gap-2 text-sm font-semibold text-gold transition-colors hover:text-gold-soft ${className}`}
    >
      {children}
    </SiteLink>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-gold">
      <span aria-hidden="true" className="h-px w-7 bg-gold/60" />
      {children}
    </p>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lead,
  className = "",
  level = "h1",
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  className?: string;
  /** Each route gets one h1; nested sections inside a page pass "h2". */
  level?: "h1" | "h2";
}) {
  const Heading = level;

  return (
    <Reveal className={`max-w-3xl ${className}`}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <Heading className="mt-4 font-display text-3xl leading-[1.1] font-semibold text-cream sm:text-4xl md:text-[2.9rem]">
        {title}
      </Heading>
      {lead ? (
        <p className="mt-5 text-base leading-relaxed text-sand sm:text-lg">{lead}</p>
      ) : null}
    </Reveal>
  );
}

export function Pill({
  children,
  tone = "gold",
}: {
  children: ReactNode;
  tone?: "gold" | "purple" | "muted";
}) {
  const tones = {
    gold: "border-gold/40 bg-gold/10 text-gold-soft",
    purple: "border-purple-light/40 bg-purple/25 text-purple-light",
    muted: "border-cream/15 bg-cream/5 text-sand",
  } as const;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.68rem] font-semibold tracking-[0.14em] uppercase ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

/** Rounded square monogram used where portraits will go. */
export function Monogram({ label }: { label: string }) {
  const initials = label
    .split(/\s+/)
    .filter((word) => word.length > 2)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <span
      aria-hidden="true"
      className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-purple-light/30 bg-purple/30 font-display text-base font-semibold text-gold-soft"
    >
      {initials}
    </span>
  );
}
