# Deo Matrix: phased delivery plan

Based on PRD Part 4.1, with the order changed so the landing page ships first. Total: roughly 12–14 weeks.

## Phase 1: Landing page ✅ DONE
**Scope:** design tokens (light/dark), glass nav that hides on scroll down, 100dvh mobile menu, hero, 7 alternating service tiles with Learn more / Get a quote, poster art per service, tax tools tile (income tax, APIT and VAT calculators driven by versioned JSON), rates summary, trust section (shows only verified items), testimonials (shown only with consent), insights teaser, two office cards, consultation form (RHF + Zod, honeypot, inline validation on blur), WhatsApp/call/mailto, mobile bottom action bar, LocalBusiness JSON-LD, 404.
**Acceptance:** `npm run build` passes; first-load JS < 170 KB (138 KB); calculator unit tests pass; no text/nav/button animation; no unverified stats or quotes rendered; 48px targets; skip link and focus ring.

## Phase 0 (parallel): Discovery and content sign-off, 1 week
**Scope:** confirm Trincomalee landline, WhatsApp number, Mount Lavinia postcode, map pins and hours; reconcile "2018" vs "15+ years"; verify stats; collect testimonial consents; logo/brand; service pricing and document checklists; IRD rate sign-off.
**Deliverables:** signed content inventory; `site.ts` and `rates.json` updated with `verified`/`verifiedOn`.
**Acceptance:** zero `TODO(verify)` left in content.

## Phase 2: MVP site (no 3D) ✅ DONE (code complete; staging/inbox checks pending)
**Scope:** 7 service pages (`/services/[slug]`: what it is, who it's for, 3–5 steps, documents, FAQs, CTA, form with the service already selected, per-service WhatsApp message); `/contact`, `/about`; API route for the form (Resend/SMTP → info@deomatrix.com, Turnstile, rate limit); privacy, terms, tool disclaimer, consent banner; per-page metadata, sitemap, OG images; analytics (Plausible); offline banner.
**Delivered:** all of the above. Official Matrix logo traced to vector (header, footer, hero, About), favicon (.ico + adaptive SVG), apple-touch/PWA icons, manifest, OG image. Form delivery is env-configured: Web3Forms, Formspree, or `functions/api/consultation.ts` (Cloudflare Pages Function: Resend + Turnstile + KV rate limit), with mailto fallback and a WhatsApp fallback on failure. JSON-LD: Organization + AccountingService/ProfessionalService per office, plus Service/FAQPage/Breadcrumb per service page. Plausible loads only after consent. `robots.txt` can be switched to noindex for staging. Build passes (home 140 KB first-load JS), 8/8 tests pass (tax + lead payload).
**Still open (needs Matrix or hosting):** form provider key, then a test lead at info@deomatrix.com; staging deploy; Lighthouse/axe run on staging; counsel review of legal drafts; Matrix sign-off on service steps, document lists and FAQs (`TODO(verify)` in `src/content/service-details.ts`).
**Acceptance:** Lighthouse 90+ on all pages, axe zero critical issues, test lead received at info@deomatrix.com, staging live on Vercel or Cloudflare Pages.

## Phase 2.1: PRD v1.1 additions ✅ DONE (code complete; items needing Matrix data are marked `TODO(verify)`)
**Delivered:**
- `/client-portal`: interactive dashboard preview with sample data labelled "Preview" (Compliance Score ring gauge with slider, Active Filings count + expandable list, Next Deadline date + countdown, Documents on File), 3 tool tiles (Compliance Calendar, Document Vault, Direct Messaging), CTAs: Client Login → `https://portal.deomatrix.com/dashboard` (new tab, `rel="noopener"`), Request Access → `/contact?service=business-solutions#quote`, View Retainer Plans → `/solutions`.
- `/solutions`: 3 draft plan tiers (`src/content/plans.ts`), price shows "Request a quote" unless `verified` + `price`; each CTA preselects Business Solutions. Also `/services` index.
- Redirects: `public/_redirects` + `vercel.json` (`/why-choose-us` → `/about#why-matrix`, `/resources/insights[/*]` → `/insights[/:slug]`); `npm run check:redirects` verifies targets and no chains.
- Insights: `content/insights/*.mdx` (3 articles), `/insights`, `/insights/[slug]` (Article + Breadcrumb JSON-LD, reading time, share). Homepage teaser now links to them.
- Contact form (FR-3): First/Last name, Email, Phone (`^\+94\d{9}$`, 07X normalised), Company (optional), Service (7 + Business Solutions + Other / General Enquiry), Message 10–2000, "We respond within 1 business day" above submit; honeypot, cooldown, WhatsApp/email fallback kept. `?service=` preselects.
- Dual-write + auto-confirmation: server pipeline in `src/lib/lead-server.ts` (store → Matrix email → confirmation email → retry pending), Cloudflare functions with D1 or webhook store, `/api/lead-retry`. Client-side webhook-first dual-write for hosted providers.
- 6 Contact FAQs + FAQPage JSON-LD.
- Rates JSON v2025-26 (`src/content/rates/2025-26.json`): exact slabs, 15% export cap (in calculator), VAT annual + quarterly thresholds, WHT table (interest 10%). APIT now computed from annual slabs ÷ 12. URL query-param state for all calculators.
- Analytics events: `whatsapp_click`, `phone_click`, `calculator_complete`, `calculator_cta_click`, `consultation_submit` (consent-gated, no PII).
- Theme: fixed alternating tiles (light `#F5F5F7`, dark `#1D1D1F`, hero `#000`), OS-following UI surfaces, footer Light/Dark/System toggle applied before paint.
- JSON-LD: `openingHoursSpecification` Mon–Fri 09:00–17:00, `url` = site root, `geo`/`sameAs`/postcode emitted only once set (TODO(verify)).
- Matrix Auditors & Co: credit block on `/services/auditing`, "Our firms" cards on `/about`.
**Still open:** live article text/dates/authors (live site could not be fetched), legacy service URL crawl, office coordinates and postcode, WhatsApp line, Matrix Auditors wording/registration/URL, plan contents, FAQ answer sign-off, end-to-end lead test on Cloudflare, Plausible goal check, Rich Results Test.

## Phase 3: Tax tools and rates hub ✅ DONE (code complete; IRD worked-example sign-off pending)
**Delivered:** `/tools` index, `/tools/income-tax`, `/tools/apit`, `/tools/vat` (assumptions, band breakdown table, print/save as PDF with print stylesheet, copy-link share, VAT registration check, "Ask an accountant" CTA), `/tools/rates` hub (income tax, APIT, VAT, WHT tables with IRD source, effective date, version, verified date), stale/unverified-rate warning (`ratesStale`: no `verifiedOn` or past `reviewBy`), service worker `public/sw.js` + `/offline` page (tools work offline after first load), static skeleton for the input before hydration. WebApplication JSON-LD per tool. Unit tests: 23 passing (tax, lead client + server pipeline, events, URL state).
**Still open:** replace hand-computed test expectations with official IRD worked examples ([CONFIRM] references); Matrix sign-off → set `verifiedOn`; confirm mixed ordinary + export income band ordering.

## Phase 3.1: Content Draft 18 Nov 2026 ✅ DONE (code complete; bracketed placeholders await Matrix)
**Delivered:** 35 job codes in 3 divisions as structured content (`src/content/services-catalog.ts`, tested); home rebuilt around the new headline, three division cards (replacing the 7 PRD service tiles), trust strip and five reasons; `/services` by division and code with filter, search and per-code Enquire; new `/find-your-service` and `/how-it-works`; About and Contact copy from the draft (reg. no. PV 00247823, Mount Lavinia head office, Trincomalee and Kalmunai branches, hotlines, WhatsApp 757); form service picker of all 35 codes grouped by division + Preferred language; JSON-LD (Organization identifier/slogan/OfferCatalog, 3 LocalBusiness records, HowTo), sitemap, nav and footer. The 7 Phase 2 service pages are kept as guides and now list their codes.
**Conflicts resolved:** draft wins over PRD copy (7 tiles → 3 divisions; Trincomalee head office → Mount Lavinia; 2 offices → 3). Retained beyond the draft: tools, insights, solutions, client portal, the 7 guide pages, the PRD form fields (first/last name, company, consent). Project Reports retired 19 Nov 2026 (page, tile, form option removed; 301 /services/project-reports → /services).
**Still open:** draft "To confirm" items, Careers (no content), Tamil/Sinhala (Phase 7), branch pages, document checklists (needs owner sign-off).

## Phase 3 (original scope), 2 weeks
**Scope:** dedicated `/tools/income-tax`, `/tools/vat` and `/tools/apit` pages with assumptions, breakdowns, printable/PDF results and share links; rates hub with IRD source, effective and verified dates; stale-rate warning; service worker for offline use; skeleton states.
**Acceptance:** results match official IRD worked examples in unit tests; Matrix sign-off; tools work offline after first load.

## Phase 4: Minimal 3D objects (apple.com style) — code complete; real-device fps testing pending
**Direction change (20 Nov 2026):** water scene dropped. Style only (no Apple assets, logos, images or copy): white `#FFFFFF` light tiles and page background (`#FBFBFD` separator between consecutive light tiles), dark theme unchanged, one calm 3D object per service/division on white.
**Delivered:** `src/components/ServiceVisualLazy.tsx` wraps the existing `ServiceVisual` poster in a fixed 4:3 box (no CLS); after `load` + idle callback and IntersectionObserver it picks a quality tier and, unless `off`, dynamically imports `src/components/three/Object3DView.tsx` (R3F canvas, PMREM RoomEnvironment studio light, soft contact shadow, slow idle turn + scroll-linked turn + subtle hover tilt; no particles). 7 procedural low-poly objects in `src/components/three/objects.ts` (6 services + Business Solutions, primitives only, well under 4k tris) with a `GLB_SLOTS` map to swap in .glb models. Tiers high/medium/low/off (`src/lib/scene3d.ts`): DPR, segment count, shadows, AA; rolling fps monitor steps down and falls back to the poster at `off`. Poster stays for reduced motion, save-data, no WebGL and low-memory/low-core devices. Used on home division tiles and `/services/[slug]`. Unit tests for tier selection, fps step-down, scroll→rotation, hover tilt, damping.
**Numbers:** home first-load JS 148 KB (< 170 KB); 3D async chunks ≈ 148 KB gzip (three 87 KB + R3F 52 KB + scene 9 KB; three is shared with Docs-to-Dashboard).
**Pending:** 60 fps on a real mid-range Android and iPhone, memory stable after 5 min, design sign-off on object models, verify fallbacks on devices.

## Phase 5: Content and trust, 1–2 weeks (blocked on Matrix content; MDX pipeline, categories, reading time and share are in place)
**Scope:** verified stats and credentials, consented testimonials, team and About content, 4–6 MDX articles (categories, reading time, share), office and team photography, FAQs (8–10).
**Acceptance:** every published claim has a `verified: true` record with source and owner.

## Phase 6: Optimise and launch, 1 week (partly started)
**Started:** security headers (`public/_headers`, `vercel.json`; CSP deferred until third parties are final), redirect map + checker. Remaining items need staging, devices and accounts.
**Scope:** Core Web Vitals tuning, QA matrix (320–1920px, both themes, VoiceOver/TalkBack/NVDA), security headers, redirects from the old site, Google Business Profiles, handover and editor docs.
**Acceptance:** PRD 4.2 quality checklist fully complete; production live.

## Later (Phase 7+)
Sinhala and Tamil (Noto fonts loaded on demand), secure document upload after a request is accepted (FR-12), headless CMS (Sanity) for staff editing (FR-15), CRM integration.
