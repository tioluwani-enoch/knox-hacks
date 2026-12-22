import { useEffect } from "react";
import type { ReactElement } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Nav } from "./components/Nav";
import { HomePage } from "./pages/HomePage";
import {
  AboutPage,
  ApplyPage,
  ConductPage,
  ContactPage,
  FaqPage,
  NotFoundPage,
  PrivacyPage,
  RegisterPage,
  RulesPage,
  SchedulePage,
  SponsorsPage,
  TeamPage,
  TracksPage,
} from "./pages";

const SUFFIX = "KnoxHacks 2027";

/** One list drives both the route table and the document title. */
const ROUTES: { path: string; title: string; element: ReactElement }[] = [
  { path: "/", title: `${SUFFIX} — Knox College's first hackathon`, element: <HomePage /> },
  { path: "/about", title: `About — ${SUFFIX}`, element: <AboutPage /> },
  { path: "/tracks", title: `Challenge tracks — ${SUFFIX}`, element: <TracksPage /> },
  { path: "/schedule", title: `Schedule — ${SUFFIX}`, element: <SchedulePage /> },
  { path: "/team", title: `Organizing team — ${SUFFIX}`, element: <TeamPage /> },
  { path: "/sponsors", title: `Sponsors & sponsorship — ${SUFFIX}`, element: <SponsorsPage /> },
  { path: "/faq", title: `FAQ — ${SUFFIX}`, element: <FaqPage /> },
  { path: "/register", title: `Register — ${SUFFIX}`, element: <RegisterPage /> },
  { path: "/apply", title: `Get notified — ${SUFFIX}`, element: <ApplyPage /> },
  { path: "/contact", title: `Contact — ${SUFFIX}`, element: <ContactPage /> },
  { path: "/code-of-conduct", title: `Code of Conduct — ${SUFFIX}`, element: <ConductPage /> },
  { path: "/rules", title: `Rules & eligibility — ${SUFFIX}`, element: <RulesPage /> },
  { path: "/privacy", title: `Privacy notice — ${SUFFIX}`, element: <PrivacyPage /> },
];

/** Reset to the top on navigation, or to the anchor when a link has a hash. */
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const target = hash ? document.querySelector(hash) : null;
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const current = ROUTES.find((route) => route.path === pathname);

  useEffect(() => {
    document.title = current?.title ?? `Page not found — ${SUFFIX}`;
  }, [current]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
      >
        Skip to content
      </a>

      <Nav />
      <ScrollManager />

      <main id="main" tabIndex={-1}>
        <div key={pathname} className="page-enter">
          <Routes>
            {ROUTES.map((route) => (
              <Route key={route.path} path={route.path} element={route.element} />
            ))}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </main>

      <Footer />
    </>
  );
}
