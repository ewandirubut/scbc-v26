# EGM Drift Report: `docs/` (2026-11-28)

Scope: every file in `docs/` except `docs/egm-reports/`, compared with the working tree at commit `676fd6c` (no tracked changes). Read-only audit: no project files were modified. Only divergences are listed.

## plan-docs-to-dashboard.md

- **Placement:** Step 3 puts the section on the home page ("page.tsx gets one import + one element"). Neither `src/app/page.tsx` nor `src/views/HomeView.tsx` renders it. It renders only on a separate route, `src/app/documents-to-dashboard/page.tsx`, which the plan does not mention.
- **Libraries:** Steps 2 and 4 specify `three`, `gsap` (ScrollTrigger, pinned scrub) and `lenis`, imported only in `DocsToDashboard.tsx`. The component is pure CSS 3D driven by a `requestAnimationFrame` loop, a scroll listener and an `IntersectionObserver` (`src/components/home/DocsToDashboard.tsx:2`, `:83-88`). No three, GSAP or Lenis code is used.
- **Dependencies:** the packages added in Step 2 are no longer used by this feature. `gsap`, `lenis` and `@react-three/fiber` are in `package.json` but imported nowhere in `src/` or `scripts/`. `three` is imported by `WaterCarousel.tsx:141` and `CurvedTheatre.tsx:79`, so "imported only in DocsToDashboard.tsx" is also false.
- **Lazy loading:** Step 3 requires `DocsToDashboardLazy.tsx` to use `next/dynamic` with `ssr:false` and a poster loading fallback. It imports `DocsToDashboard` statically, with no dynamic import or loading fallback (`DocsToDashboardLazy.tsx:5`).
- **Scene:** Step 4 calls for about 8 sheets that morph into a ring matching PortalPreview's score ring. The code has 5 documents (`DOCS`, `DocsToDashboard.tsx:21-27`) that file into a "Documents" list inside a glass dashboard. The ring is a separate element and the sheets never form it.
- **PortalPreview:** no `PortalPreview` component exists anywhere in `src/`.
- **Ring colours:** Step 4 asks for track `--border` and arc `--success`/`--warning`/`--error` chosen by score. The track is hard-coded `rgba(15,23,42,.08)`, the arc is a fixed green gradient `#34C77B` to `#1A8F4C`, and the score text is `#1D1D1F` (`DocsToDashboard.tsx:107-110`). Colour does not change with score.
- **Fallbacks:** Step 5 lists prefers-reduced-motion, no WebGL, `hardwareConcurrency<=4`, `deviceMemory<=4` and `saveData`. Only `prefers-reduced-motion` is checked (`DocsToDashboardLazy.tsx:11`).
- **Poster:** Step 5 wants a static SVG/markup poster that is also the SSR fallback. `DocsToDashboardPoster.tsx` exports only the heading, the caption and `SAMPLE_SCORE`. The "static" view is the same live component rendered at `p = 1`.
- **Theme:** Step 6 requires reading CSS variables with `getComputedStyle`, plus a `MutationObserver` on `<html data-theme>` and a `prefers-color-scheme` listener. None is present; colours are hard-coded for light mode.
- **CTA:** Step 8 specifies "Request Access" linking to `/contact?service=business-solutions#quote`. The section has "Request a quote" (`/contact#quote`) and "Browse services" (`/services`) (`DocsToDashboardLazy.tsx:22-23`). `business-solutions` is not a valid service option (`src/content/site.ts:110-124`).
- **Unlinked logic:** the 3D tilt, the counters and the bar chart (`BARS`, `DocsToDashboard.tsx:29`) are not described in the plan.

## PRD-addendum-v1.1.md

- **§1.2 Business facts:** the Mount Lavinia address in code is `No. 52A, Pasal Mawatha, Madirimulla Road, Mount Lavinia, Dehiwala`, with `postalCode: null` (`site.ts:44-46`). The doc gives `#52A, Attidiya, Manthrimulla Cross Rd` with 10370 or 10350. The code also lists a third office (Kalmunai, `site.ts:63-70`) and a hotline `+94 11 778 0838` (`site.ts:15-18`). Neither appears in the doc.
- **§1.2 WhatsApp:** code uses `94762100757` with `verified: false` (`site.ts:20`). The doc leaves the choice open as [CONFIRM], so the doc has not been updated.
- **§1.4 / §3.3 Events:** `calculator_complete` and `calculator_cta_click` are declared (`src/lib/events.ts:2`) but never fired by any component. `whatsapp_click` and `phone_click` fire through the link listener in `ConsentBanner.tsx:22`. `consultation_submit` fires from `ContactForm.tsx:62`. The `phone_click` office values add `kalmunai` beyond `trinco`/`colombo` (`events.ts:4`).
- **§1.7 Routes:**
  - `/services/[slug]` (7 pages) does not exist. The six guide pages were merged into `/guides`, and old URLs redirect to `/guides#<slug>` (`public/_redirects`).
  - `/solutions` and `/client-portal` are absent and redirect to `/services`.
  - `/tools/*` and `/tools/rates` are absent; `/tools*` redirects to `/tax-calculator`.
  - `/insights` and `/insights/[slug]` are absent and redirect to `/`.
  - `/disclaimer` is `/tool-disclaimer`.
  - Routes not in the IA: `/guides`, `/how-it-works`, `/documents-to-dashboard`, `/tin-finder`, `/services/tin-registration`, `/offline`, and the language prefixes `/ta`, `/si`, `/hi`, `/de`, `/fr`.
- **§2.2 Theme:** `<html data-theme="light">` and `colorScheme: 'light'` are hard-coded (`src/app/layout.tsx:27,31`). The CSS has no `prefers-color-scheme` rule, the footer has no Light/Dark/System toggle, and no choice is saved to `localStorage`.
- **§2.5 Lead capture:** dual-write, auto-confirmation and retry match the doc (`src/lib/lead-server.ts`). No drift.
- **FR-3 Form:**
  - The service list is the 35 catalogue codes plus "Other / General Enquiry" (`site.ts:110-113`). It is not "the 7 services + Business Solutions + Other", and there is no Business Solutions option.
  - Fields not in the doc: required `consent` (must be true) and optional `preferredLanguage` (`src/lib/validators.ts:13-14`).
  - The server truncates messages over 2000 characters instead of rejecting them (`lead-server.ts:28`).
- **FR-6 Calculators:**
  - **Rates are hard-coded.** The live calculator defines its own `RELIEF_2025_26` and `SLABS_2025_26` (`src/lib/income-tax-calc.ts:7-10`) and never reads `src/content/rates/2025-26.json`. This breaks "Rates are never hard-coded in components". The JSON is read only by `/tool-disclaimer`.
  - **No APIT or VAT tools, no foreign-income cap, no URL state.** Only an income tax calculator ships, at `/tax-calculator`. The VAT, registration check, APIT and 15% cap logic (`src/lib/tax.ts`) and the URL-state logic (`src/lib/calc-state.ts`) are imported only by their tests.
  - **Version fields.** `verifiedBy` is still `TODO(verify)` and `verifiedOn` is `null`. The JSON adds `reviewBy` and per-section sources, which the doc schema does not include.
- **FR-7 Rates Hub:** the `wht` array exists in the JSON with Interest only, but no page renders a WHT/AIT table.
- **FR-12 / FR-13:** `/client-portal` (Must) and `/solutions` (Should) are not implemented. Both redirect to `/services` with the comment "v24: Business Solutions (retainers + client portal) removed".
- **FR-14 Insights:** no `/content/insights/*.mdx` and no insights route; the 3 articles are not migrated. `/insights*` redirects to `/`.
- **FR-15 FAQs:** `src/content/contact-faqs.ts` has 7 FAQs, not 6. "Are fees fixed or retainer-based?" is now "How are your fees quoted?", and "What is a job code?" was added.
- **§3.5 Redirects:**
  - `public/_redirects` sends `/resources/insights*`, `/solutions` and `/client-portal` to `/` or `/services`. The map says `/insights/:slug`, `/solutions` (preserved) and `/client-portal` (preserved).
  - **`vercel.json` contradicts `public/_redirects`:** it redirects `/resources/insights` to `/insights`, `/resources` to `/insights`, and `/solutions` to `/client-portal`. All three targets 404, which breaks the "single 301 to a 200 page" exit check on Vercel.
  - Legacy service URLs are still a TODO.
- **§3.5 JSON-LD:**
  - Three office records, not two (`src/lib/seo.ts:23`).
  - `geo` is omitted, because every `geo` is `null`.
  - The Mount Lavinia `postalCode` is omitted.
- **§3.6 Matrix Auditors:**
  - The audit credit sits in a note on `/guides` (`src/app/guides/page.tsx:21`), not on an Auditing page, and has no link because `url` is `null`.
  - The About page "Our firms" block shows five group firms from `groupFirms`: Deo Matrix, S&C Business Consultants, Hezron Exports, Matrix MyTax and Edson Voltx (`site.ts:149-160`). Matrix Auditors & Co is not among them, and there is no line explaining the relationship.
- **Phase 2 exit criteria:** `/client-portal` and `/solutions` are not live, the insights are not migrated, and the calculator events never fire.

## prd-v1.1-audit-request.txt

This file is the change request that produced `PRD-addendum-v1.1.md`. Its five items drift in the same way as the matching addendum sections above (client portal, `/solutions`, redirects, insights, contact data, calculators, WHT, form, dual-write, FAQs, events, theme). Divergences specific to this file:

- **Brand and domain:** the request names `scbcmatrix.com`, `info@scbcmatrix.com` and `portal.scbc.lk/dashboard`. The code uses Deo Matrix branding, `info@deomatrix.com` (`src/content/site.ts:11-14`, `functions/api/consultation.ts:5`) and `https://deomatrix.com` (`site.ts:180`). No portal link exists.
- **Item 1, `/client-portal` and the portal link:** neither exists. `/client-portal` redirects to `/services`.
- **Item 2, JSON-LD for "both offices":** the code emits three office records. Mount Lavinia is now the head office and Trincomalee a branch (`site.ts:42-70`). Lat/long is not set (`geo: null`).
- **Item 3, calculators:** income tax only. APIT, VAT, the 15% cap and URL query state are not wired into any page (see FR-6 above).
- **Item 4, service list:** "Business Solutions" is missing from the form's service options.
- **Item 5, theme:** the site is locked to light mode. There is no OS-following or manual toggle.

## original-brief.txt

- **Brand and company:** the brief builds "SCBC Matrix" for S&C Business Consultants (Pvt) Ltd with `info@scbcmatrix.com`. The code is "Deo Matrix (Pvt) Ltd", `info@deomatrix.com`, with registration `PV 00247823` (`src/content/site.ts:3-14`). S&C appears only as a group firm card (`site.ts:152`).
- **Services:**
  - The brief lists 7 services, including Project Reports. `services` has 6 (`site.ts:83-102`); Project Reports is retired, and `/services/project-reports` redirects to `/services`.
  - The site is organised around a 35-service catalogue in 3 divisions (`src/content/services-catalog.ts`), which the brief does not mention.
  - The 7 service pages do not exist. Service content lives on `/guides`.
- **Offices and JSON-LD:** the brief wants two records, with Trincomalee as head office and Mount Lavinia as a branch. The code has three records (Mount Lavinia head office, Trincomalee, Kalmunai). The Trincomalee street is `No. 135, 2nd Floor, Harbour Road`, not "Inner Harbour Rd, Orr's Hill" (`site.ts:55`).
- **Stats:** the brief treats `500+`, `15+` and `98%` as published facts. All three are gated off (`verified: false`, `site.ts:74-77`). Only "2018" renders, and its owner is still `TODO: Matrix owner`.
- **Motion rules (strict, "no animation on text… no scroll reveals"):**
  - `TaglineReveal.tsx` animates tagline words on scroll.
  - `TypeText.tsx` is a typewriter text effect.
  - `Reveal.tsx` adds `.reveal`/`.s-reveal` scroll reveals site-wide; about 40 elements use a `reveal` class.
  - `DocsToDashboard.tsx` ticks counters up (`score`, line 92).
- **3D architecture:**
  - The brief asks for one plain three.js engine class and one fixed full-screen canvas behind the HTML, carrying seven procedural objects on a Gerstner-wave water surface with buoyancy, splash particles and PMREM lighting.
  - The code instead has separate per-section canvases: `WaterCarousel.tsx` (a curved band of division videos with a shader ripple), `CurvedTheatre.tsx` and `ScrollSequence.tsx` (a 96-frame image sequence).
  - None of the seven objects, the Gerstner water, buoyancy, splash pool, blueprint toggle, bloom or ACES post-processing exists.
- **Quality tiers:** the brief steps down a tier below 40 fps. `FpsMonitor` defaults to `minFps = 50` (`src/lib/scene3d.ts:24`).
- **Reveals:** the brief says to "drive reveals from scroll position, not IntersectionObserver". `Reveal.tsx`, `TaglineReveal.tsx`, `DocsToDashboard.tsx` and `WaterCarousel.tsx` all use IntersectionObserver.
- **Fonts:**
  - The `--font` stack drops `"Inter"`, `"Helvetica Neue"` and Arial (`src/styles/tokens.css:8`), and no self-hosted Inter exists.
  - Headings use "Host Grotesk", loaded from `fonts.gstatic.com` (`src/styles/globals.css:5-8`). The brief does not mention it.
  - Noto Sans Sinhala/Tamil loading is not implemented.
- **Overflow:** the brief says "Use overflow-x: clip, never hidden". `body` sets `overflow-x: hidden` (`globals.css:16`).
- **Theme:** the brief asks for light and dark themes. The site is light only (`src/app/layout.tsx:27,31`).
- **Tools:** VAT, APIT and the tax rates hub are absent; only the income tax calculator ships. Its rates are hard-coded (`src/lib/income-tax-calc.ts:7-10`) instead of read from the versioned JSON.
- **Calculator CTA:** there is no "Want an accountant to verify this?" CTA. The page offers "Get help filing" on WhatsApp (`src/app/tax-calculator/page.tsx:34`).
- **Insights (MDX):** not implemented.
- **Mobile bar:** the brief's labels are Call, WhatsApp and Consult. The code has "WhatsApp us", "Call" and "Enquire" (`src/components/MobileBar.tsx:12-14`).
- **Not in the brief:**
  - the TIN Finder (`/tin-finder`) and TIN application sent over WhatsApp (`ItrApplicationForm.tsx`);
  - the `/how-it-works` and `/documents-to-dashboard` routes;
  - the language versions (ta, si, hi, de, fr);
  - the service worker and offline page (`public/sw.js`, `/offline`);
  - the Branch locator.
- **Tax data:** the brief's corporate rates (30% / 15% / 45%) and the 45% special individual rate are absent from `src/content/rates/2025-26.json`. So is the APIT Table 01 formula list; the code derives APIT from annual bands divided by 12 (`src/lib/tax.ts:36`).

## website-content-draft-2026-11-18.txt

- **Company name:** the draft uses "S&C Business Consultants (Pvt) Ltd (SCBC)" throughout, including the About heading "About SCBC" and "Why Choose SCBC". The code presents "Deo Matrix (Pvt) Ltd" (`src/content/site.ts:4-5`).
- **Group name:** the draft says "part of Matrix Group Holdings". The code says `group: 'Deo Matrix Group Holdings'` (`site.ts:23`).
- **Addresses** (`site.ts:42-70`):
  - Head office: the draft has "No. 52A, Pasal Mawatha, Attidiya, Mount Lavinia, Dehiwala". The code has "No. 52A, Pasal Mawatha, Madirimulla Road".
  - Trincomalee: the draft has "Inner Harbour Road". The code has "Harbour Road".
  - Kalmunai: the draft has "No. 30, 1st Floor, Temple Road, Kalmunai-03". The code drops "1st Floor".
- **Hotline:** the draft lists `+94 26 222 7878` and `+94 11 778 0838`. Only `+94 11 778 0838` is published (`site.ts:15-18`).
- **Enquiry form fields:**
  - The draft has a single "Name" and "Phone / WhatsApp". The code splits First and Last name, and adds Company name and a required consent box (`src/lib/validators.ts`).
  - The preferred language options are English, Tamil and Sinhala (`validators.ts:13`), matching the draft.
- **Find Your Service:**
  - The draft defines a page that shows matching codes per client group. `/find-your-service` has no page and redirects to `/services` (`public/_redirects:19`).
  - `clientGroups` (`src/content/services-catalog.ts`) is defined but rendered nowhere; it is used only in `catalog.test.ts`.
- **Trust strip:** "Qualified professionals · Accuracy and compliance · Timely delivery · Confidentiality". `trustStrip` is exported from `services-catalog.ts` but rendered by no component.
- **Services page:** the draft asks for a division filter and a search box. Neither exists in `src/app/services/` or `src/components/services/`.
- **Pages:**
  - The draft's six pages are Home, About, Services, Find Your Service, How It Works and Contact.
  - The nav adds Guides, TIN Finder and Tax Calculator (`src/lib/nav.ts:4-10`), plus `/documents-to-dashboard`. The draft has none of these.
  - Careers has no placeholder.
- **Global features:**
  - The draft wants a sticky header with a "Request a Quote" button. `Header.tsx` has no quote button.
  - The draft wants a floating WhatsApp button on every page. WhatsApp sits in the mobile bar only (`MobileBar.tsx:12`), and the only fixed floating element is the language picker (`LanguagePicker.tsx:69`).
- **Languages:**
  - The draft wants English, Tamil and Sinhala, with core pages translated. The code adds Hindi, German and French (`src/i18n/config.ts:5`).
  - Only `/` is translated (`readyRoutes`, `config.ts:22-24`).
- **Visual style:** the draft specifies navy `#15324B`, blue `#23618A` and gold `#C8A75A`. The site uses the Apple-style palette from the PRD (`src/styles/tokens.css`).
- **Email:** the draft leaves a placeholder. The code publishes `info@deomatrix.com`, still marked `TODO(verify)` (`site.ts:11-12`).
- **Options to Add Value:** #5 (one page per branch) is not built; branches appear in `BranchLocator.tsx`. #6 (document checklists), #7 to #9 (portal, payment, subscriptions) and #10 (resource centre) are not built. Contact FAQs exist.

## SCBC-PRD-v1.0.pdf

Items already reported under `original-brief.txt` also apply here and are not repeated: brand and company, 7 service pages, Project Reports, motion rules, 3D water and seven objects, fonts, the light-only theme, VAT and APIT tools, hard-coded rates, Insights, the two-office JSON-LD and the stats. Divergences specific to this file:

- **§1.7 IA and nav:**
  - The PRD sets a primary nav of at most 5 items: Services, Tools, Insights, About, Contact. `primaryNav` has 7: Services, Guides, TIN Finder, Tax Calculator, How it works, About, Contact (`src/lib/nav.ts:4-10`).
  - Tools and Insights entries do not exist.
  - The Home spec (hero, 7 service tiles, tools tile, testimonials, insights, locations) does not match `HomeView.tsx`. That file renders a skyline hero, the 3-division `WaterCarousel`, the tagline reveal and why-choose tilt cards, and has no tools, testimonials or insights blocks.
- **FR-1 tiles:** the PRD asks for 7 service tiles with "Learn more / Get a quote". The home page shows 3 division panels.
- **FR-2 service pages:** there are no per-service pages with steps, required documents and FAQs. Guides are tabs on `/guides`, and old service URLs redirect there.
- **FR-3 form:** the PRD fields "business type" and "preferred contact method" are absent from `consultationSchema` (`src/lib/validators.ts`). Fields not in v1.0: first and last name, company name, preferred language, consent. Email goes to `info@deomatrix.com`, not `info@scbcmatrix.com`.
- **FR-5 locations:** three office cards, not two. Kalmunai was added (`src/content/site.ts:63-70`).
- **FR-6 tools:**
  - No shareable result link is wired up; `calc-state.ts` is used only by its tests.
  - There is no PDF/print result.
  - There is no "Want an accountant to verify this?" soft CTA.
  - Offline support: only `/tax-calculator` is precached (`public/sw.js:4`).
- **FR-7 rates hub:** there is no rate-table page showing IRD source, effective date and last-verified date. There is also no stale-rate warning: `reviewBy` in the rates JSON is never read.
- **FR-9 insights / FR-11 team / FR-12 upload / FR-15 admin content:** none is implemented. There is no MDX, no CMS and no team section.
- **FR-13 language:** the PRD has English at launch, with Sinhala and Tamil in Phase 2. The code ships 6 locales (adding hi, de, fr), with only `/` translated (`src/i18n/config.ts:5,22-24`).
- **§3.3 stack:**
  - The PRD names three.js + React Three Fiber + drei, plus Zustand. `@react-three/fiber` is installed but unused, drei and Zustand are absent, and the 3D is plain three.js imported dynamically per component.
  - The PRD offers a server action or API route for email. The code uses Cloudflare Pages Functions (`functions/api/consultation.ts`), with D1/webhook storage that the PRD does not mention.
- **§3.3 folder structure:**
  - `/src/three` (shared Canvas, WaterSurface, objects, splash particles) does not exist.
  - Routes `/services/[slug]`, `/tools/[slug]` and `/insights` do not exist.
  - Inter is not in `/public`.
  - `src/views/` and `src/i18n/` are not in the plan.
- **§3.4 performance:**
  - The PRD wants one shared WebGL context for the whole page. `WaterCarousel.tsx`, `CurvedTheatre.tsx` and `ScrollSequence.tsx` each create their own canvas.
  - The highest tier uses `dpr: 2` (`src/lib/scene3d.ts:15`). The PRD caps the pixel ratio at 1.5 on mobile, and the code applies no mobile-specific cap.
  - The planar reflection/refraction water and the instanced splash pool (4,000/1,500/600) are absent.
- **§3.5 SEO:** the PRD asks for Open Graph images made from the poster renders. Every page uses one static `/og-image.png` with alt text "Deo Matrix logo" (`src/lib/seo.ts:18-19`).
- **§4.2 checklist:** "No text, nav or button animates at any time" fails (`TaglineReveal.tsx`, `TypeText.tsx`, `Reveal.tsx`), and "Light and dark modes both verified" cannot pass while the site is light only.

## SCBC-PRD-v1.1-Addendum.pdf

The text matches `PRD-addendum-v1.1.md` section for section, so every divergence listed under that heading applies here too. The only difference is branding: the PDF uses SCBC Matrix, `scbcmatrix.com`, `info@scbcmatrix.com` and `portal.scbc.lk/dashboard`, while the Markdown copy uses Deo Matrix and `deomatrix.com`.

- **Doc-to-doc drift:** the PDF and `PRD-addendum-v1.1.md` disagree on brand, domain, lead email and portal URL. The code follows the Markdown version (`info@deomatrix.com`, `https://deomatrix.com`), so the PDF is stale.

## build-before.txt

This is a build log, not a design document. It is the Step 1 baseline from `plan-docs-to-dashboard.md`. Its route table no longer matches the app:

- **Routes in the log that are now gone** (all redirect in `public/_redirects`): `/client-portal`, `/find-your-service`, `/insights`, `/insights/[slug]` (3 articles), `/services/[slug]` (6 paths), `/solutions`, `/tools`, `/tools/apit`, `/tools/income-tax`, `/tools/rates`, `/tools/vat`.
- **Routes in the app that are not in the log:** `/guides`, `/documents-to-dashboard`, `/tax-calculator`, `/tin-finder`, `/services/tin-registration`, and the `[lang]` home pages (`/ta`, `/si`, `/hi`, `/de`, `/fr`).

## build-after.txt

This is a build log, not a design document. It has the same route drift as `build-before.txt` above. In addition:

- **Size:** the log shows `/` growing from 194 B to 2.63 kB (147 kB first load), which reflects the plan's home-page placement of the section. The section now lives only on `/documents-to-dashboard`, so these figures no longer describe the current build.
- **APIT and VAT pages:** the log lists `/tools/apit` and `/tools/vat` as built pages. Those calculators now exist only as test-covered library code (`src/lib/tax.ts`, `src/lib/calc-state.ts`) with no route.
