# KnoxHacks 2027 — Accessibility and Performance Report

*Deliverable 11 · Technology & Registration · 2026-12-17*

## 1. What was tested and how

- **Tool:** axe-core 4.10.3 (automated WCAG 2.0/2.1/2.2 rule set) run in Chromium on the built site, served through `wrangler dev` on the same code that is on `main`.
- **Pages:** `/`, `/about`, `/tracks`, `/schedule`, `/team`, `/sponsors`, `/faq`, `/apply`, `/contact`, `/code-of-conduct`, `/rules`, and an unknown path (the 404 view) — 12 views.
- **Viewports:** desktop default and mobile 390 × 844.
- **Other checks:** heading outline per page, horizontal overflow at 390 px, tap-target sizes, reduced-motion support in CSS and JS, live asset sizes and response times with `curl` (3 samples each).
- **Not covered by this pass:** a full manual keyboard-only walk, screen-reader testing (VoiceOver/NVDA), tablet viewport, and cross-browser runs in Safari and Firefox. These stay on the list for the next manual pass.

## 2. What failed at first, and what was fixed

| Finding | Pages | Before | Fix |
|---------|-------|--------|-----|
| Heading order skipped from `h1` to `h3` on sub-pages | `/about`, `/tracks`, `/schedule`, `/team`, `/sponsors`, `/code-of-conduct`, `/rules`, `/apply` (success state), every page via the footer columns | `heading-order` violation | Sub-page section and card headings and the footer column titles are now `h2`; the home page already used `h2` under its `h1` |
| Footer legal text too low contrast | every page | `text-sand/55` = 4.33:1 and `text-sand/45` = 3.27:1 at 12 px (needs 4.5:1) | both moved to `text-sand/65` = 5.58:1 |
| Track card numbers too low contrast | `/tracks` | `--color-purple-light` `#8b6fb8` on the card background = 4.21:1 at 14 px | token lightened to `#9a82c4` = 5.39:1 (used for text on dark backgrounds only; hero underline unaffected) |
| Definition list structure invalid | `/rules` | `dlitem` and `definition-list` (dt/dd nested two wrappers deep) | each row is now one `dl > div > dt + dd` group |

**After the fixes:** zero axe-core violations on all 12 views at desktop width. No horizontal overflow on any of the 11 routes at 390 × 844 (content width fits the viewport on every page).

## 3. Checklist status (matches the workflow document's table)

| Test | Status | Notes |
|------|--------|-------|
| Mobile layout | Pass at 390 × 844 | No horizontal scroll; nav collapses to a menu button |
| Tablet layout | Not tested | Needs a manual pass at ~768 px and ~1024 px |
| Desktop layout | Pass | 11 routes plus 404 render without overflow |
| Keyboard navigation | Partial | Skip-to-content link, gold `:focus-visible` outline, native `details`/`summary` for FAQ, native form controls. Full tab walk not yet done by a person |
| Form accessibility | Pass (axe) | Every input has a visible label; success message uses `role="status"`; errors have their own text. Live error state was not audited |
| Color contrast | Pass | All text now ≥ 4.5:1 in automated checks |
| Reduced motion | Pass | CSS `@media (prefers-reduced-motion: reduce)` and JS `matchMedia` check both present; animations and smooth scroll are switched off |
| Loading performance | Pass | See numbers below |
| Cross-browser compatibility | Not tested | Needs Safari and Firefox spot-check |
| Images | Pass | Only one raster image (hero, 65 KB) with a descriptive `alt`; icons are inline SVG with `aria-hidden` |
| Page titles and headings | Pass | Every route sets its own `document.title`, one `h1` per page, outline now in order |

## 4. Performance numbers (live site, 2026-12-17)

| Resource | Size | Gzip | Typical transfer time |
|----------|------|------|-----------------------|
| HTML | 3.2 KB | — | ~0.10 s |
| JavaScript (React app) | 322 KB | 100 KB | ~0.14 s |
| CSS | 49 KB | 8.8 KB | ~0.10 s |
| Hero image (`fox-hero.jpg`) | 65 KB | — | ~0.10 s |

Notes:

- No build-time third-party JavaScript. Google Fonts (Fraunces, Inter) load with `display=swap` from `fonts.googleapis.com`; they are the only external render-blocking request. Self-hosting the two font files later would remove that dependency.
- The Cloudflare Web Analytics beacon (~small script) and the Turnstile widget script load on the home page.
- Everything is behind Cloudflare's CDN with HTTP/2 and HSTS.

## 5. Known issues to fix before registration opens

1. **Tap targets below 24 × 24 px on mobile.** Footer and policy link lists measure about 17 px tall, standalone text links ("See the full schedule", "Sponsorship options", "Ask something else") about20 px, FAQ `summary` rows 23 px. Inline links inside a sentence are exempt under WCAG 2.2 (2.5.8), but these standalone links are not. Fix: add vertical padding (`py-1` on list links, `py-1.5` on TextLink) — worth doing in one small CSS pass before launch.
2. **Unknown paths return HTTP 200** (the SPA fallback serves the 404 view with 200). People see the 404 page; search engines see a soft 404. Fix needs a Worker check for unmatched paths, decision pending.
3. **App needs JavaScript.** Expected for a React SPA; `<noscript>` is not present. Not a blocker for a campus hackathon audience.
4. **Tablet, Safari/Firefox and screen-reader passes still open.**

## 6. What stays open from this report

- [ ] Tablet viewport pass (768 px, 1024 px).
- [ ] Manual keyboard-only walk of the notify form (tab, submit, error, success).
- [ ] Safari and Firefox spot-check.
- [ ] Tap-target padding fix.
- [ ] Optional: self-host the two fonts.
