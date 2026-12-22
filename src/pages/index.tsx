import { About } from "../components/About";
import { BecomeSponsor } from "../components/BecomeSponsor";
import { Contact } from "../components/Contact";
import { Faq } from "../components/Faq";
import { Notify } from "../components/Notify";
import { CodeOfConduct, PrivacyNotice, Rules } from "../components/Policy";
import { Register } from "../components/Register";
import { Schedule } from "../components/Schedule";
import { Sponsors } from "../components/Sponsors";
import { Team } from "../components/Team";
import { Tracks } from "../components/Tracks";
import { Button, Container, Eyebrow } from "../components/ui";

/** Thin route wrappers — each page owns one section component. */
export function AboutPage() {
  return <About />;
}

export function TracksPage() {
  return <Tracks />;
}

export function SchedulePage() {
  return <Schedule />;
}

export function TeamPage() {
  return <Team />;
}

export function SponsorsPage() {
  return (
    <>
      <Sponsors />
      <BecomeSponsor />
    </>
  );
}

export function FaqPage() {
  return <Faq />;
}

export function ApplyPage() {
  return <Notify headingLevel="h1" />;
}

export function ContactPage() {
  return <Contact />;
}

export function ConductPage() {
  return <CodeOfConduct />;
}

export function RulesPage() {
  return <Rules />;
}

export function RegisterPage() {
  return <Register />;
}

export function PrivacyPage() {
  return <PrivacyNotice />;
}

export function NotFoundPage() {
  return (
    <section className="py-24 sm:py-32">
      <Container>
        <Eyebrow>404</Eyebrow>
        <h1 className="mt-4 max-w-2xl font-display text-4xl leading-tight font-semibold text-cream sm:text-5xl">
          This trail doesn't go anywhere.
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-sand">
          That page isn't here — the fox must have carried it off. Everything
          else is one click away.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/">Back to the start</Button>
          <Button href="/tracks" variant="secondary">
            See the tracks
          </Button>
        </div>
      </Container>
    </section>
  );
}
