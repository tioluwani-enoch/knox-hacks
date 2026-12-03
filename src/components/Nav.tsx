import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { navLinks, site } from "../content";
import { ScrollProgress } from "./motion";
import { Button, Container } from "./ui";

function FoxMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M4.5 3.2l7.1 5.6h8.8l7.1-5.6-1.7 10.9C24.6 20.6 20.8 25 16 25S7.4 20.6 6.2 14.1L4.5 3.2zm8.9 12.6a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6zm5.2 0a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6zM16 20.1c1.5 0 2.7-.9 2.7-2.1-1.6.7-3.8.7-5.4 0 0 1.2 1.2 2.1 2.7 2.1z" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="group flex items-center gap-2.5 text-cream transition-opacity hover:opacity-90"
    >
      <span className="flex size-9 items-center justify-center rounded-lg border border-gold/30 bg-purple/40 text-gold transition-transform duration-300 group-hover:-rotate-6">
        <FoxMark className="size-5.5" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.05rem] font-semibold tracking-tight">
          KnoxHacks
        </span>
        {!compact ? (
          <span className="mt-0.5 text-[0.6rem] font-semibold tracking-[0.28em] text-gold/80">
            {site.year}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);

  // Six links plus the CTA need ~800px, so the full nav only appears at lg.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (query.matches) setOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-cream/10 bg-ink/85 backdrop-blur-md">
      <ScrollProgress />
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <Logo />

          <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                to={link.href}
                className={({ isActive }) =>
                  `relative py-1 text-sm transition-colors after:absolute after:-bottom-0.5 after:left-0 after:h-px after:bg-gold after:transition-all after:duration-300 ${
                    isActive
                      ? "text-cream after:w-full"
                      : "text-sand after:w-0 hover:text-cream hover:after:w-full"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Button href="/apply" size="sm">
              Get notified
            </Button>
          </nav>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-cream/15 text-cream lg:hidden"
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </Container>

      {open ? (
        <div id="mobile-nav" className="border-t border-cream/10 bg-forest lg:hidden">
          <Container className="py-3">
            <nav aria-label="Primary mobile" className="flex flex-col">
              {navLinks.map((link) => (
                <NavLink
                  key={link.href}
                  to={link.href}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `border-b border-cream/5 py-3 text-sm last:border-0 ${
                      isActive ? "text-gold" : "text-sand hover:text-cream"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <Button href="/apply" onClick={() => setOpen(false)} className="mt-3 w-full">
                Get notified
              </Button>
            </nav>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
