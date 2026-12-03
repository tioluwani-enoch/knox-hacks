import { footer, site } from "../content";
import { Logo } from "./Nav";
import { SiteLink } from "./SiteLink";
import { Container } from "./ui";

export function Footer() {
  return (
    <footer className="border-t border-cream/10 bg-ink">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_2fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-sand/80">
              {footer.blurb}
            </p>
            <p className="mt-4 text-sm text-gold/90">
              {site.dates}
              <br />
              <span className="text-sand/70">{site.location}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {footer.columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-[0.65rem] font-semibold tracking-[0.2em] uppercase text-cream/60">
                  {column.title}
                </h3>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.href + link.label}>
                      <SiteLink
                        href={link.href}
                        className="text-sm text-sand/85 transition-colors hover:text-cream"
                      >
                        {link.label}
                      </SiteLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 border-t border-cream/10 pt-6">
          <p className="text-xs leading-relaxed text-sand/55">
            {footer.disclaimer}
          </p>
          <p className="mt-4 text-xs text-sand/45">
            © {site.year} KnoxHacks · Built by the Technology &amp; Registration
            team · {site.domain}
          </p>
        </div>
      </Container>
    </footer>
  );
}
