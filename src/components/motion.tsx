import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

/**
 * Fades content up the first time it scrolls into view.
 * Everything is decorative: with reduced motion (or no IntersectionObserver)
 * content renders immediately, so nothing ever depends on JS to be readable.
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "reveal-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/** Deterministic pseudo-random in [0,1) so the field is stable across renders. */
function noise(index: number, salt: number) {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

/** Drifting gold sparks. Purely decorative. */
export function Fireflies({ count = 18 }: { count?: number }) {
  const flies = Array.from({ length: count }, (_, index) => {
    const x = 4 + noise(index, 1) * 92;
    const y = 12 + noise(index, 2) * 78;
    const size = 2 + noise(index, 3) * 3;
    const duration = 9 + noise(index, 4) * 12;
    const delay = noise(index, 5) * 12;

    return {
      key: index,
      style: {
        left: `${x}%`,
        top: `${y}%`,
        width: `${size}px`,
        height: `${size}px`,
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`,
      } satisfies CSSProperties,
    };
  });

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {flies.map((fly) => (
        <span key={fly.key} className="firefly" style={fly.style} />
      ))}
    </div>
  );
}

/**
 * Scrolling band of one-liners. Hidden from screen readers — every phrase also
 * appears in normal page copy, so it is decoration, not information.
 */
export function Ticker({ items }: { items: readonly string[] }) {
  return (
    <div
      aria-hidden="true"
      className="ticker relative overflow-hidden border-y border-cream/10 bg-purple-deep/25 py-3"
    >
      <div className="ticker-track flex w-max">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center">
            {items.map((item) => (
              <li
                key={`${copy}-${item}`}
                className="flex items-center gap-6 pr-6 text-[0.7rem] font-semibold tracking-[0.22em] whitespace-nowrap text-sand/70 uppercase"
              >
                <span className="size-1 rounded-full bg-gold/70" />
                {item}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/** Thin gold reading-progress line under the header. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
      if (ref.current) {
        ref.current.style.transform = `scaleX(${progress})`;
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-gold via-gold-soft to-purple-light"
    />
  );
}
