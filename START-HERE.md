# Deo Matrix Website: Start Here

Status (18 Nov 2026): **Phases 1, 2, 2.1, 3 and 3.1 (Content Draft 18 Nov 2026: 35 job codes) code complete.** Next: Matrix answers to the `[bracketed]` placeholders and section 5, then Phase 4 (3D) and Phase 5 content.

## 1. Run it in VS Code
1. Install **Node.js 18.18+** (20 LTS recommended) from https://nodejs.org.
2. Unzip, then in VS Code use **File → Open Folder** and pick this folder. Accept the recommended extensions.
3. Open the terminal (Ctrl+`) and run:
   ```
   npm install
   npm run dev
   ```
4. Open http://localhost:3000
5. Other commands:
   - `npm run build`: production build, static export to `out/`
   - `npm test`: calculator, form, lead pipeline, events and URL-state tests
   - `npm run check:redirects`: after a build, checks the redirect map
6. Optional: copy `.env.example` to `.env.local` and set the form/analytics keys (see README.md).

## 2. What's in this folder
| Path | What |
|---|---|
| `docs/Matrix-PRD-v1.0.pdf` | The original PRD |
| `docs/Matrix-PRD-v1.1-Addendum.pdf` / `.md` | The 5 mandatory additions from the live-site audit (overrides v1.0 where it differs) |
| `docs/website-content-draft-2026-11-18.txt` | Client content draft (18 Nov 2026): 3 divisions, 35 job codes, new copy. **Overrides earlier copy where it differs** |
| `docs/original-brief.txt`, `docs/prd-v1.1-audit-request.txt` | The source briefs |
| `PHASES.md` | The full phase plan, with scope and acceptance criteria |
| `README.md` | Technical setup: form providers, analytics, SEO, logo |
| `src/app/` | Pages (home, services/[slug], about, contact, legal) |
| `src/components/` | UI sections and components |
| `src/content/services-catalog.ts` | The 35 job codes, 3 divisions, Find Your Service groups, How It Works steps, Why Choose reasons |
| `src/content/` | Site content, `rates/2025-26.json` (tax rates; never hard-code them), plans, FAQs |
| `content/insights/` | Insight articles (Markdown/MDX) |
| `functions/api/consultation.ts` | Optional Cloudflare Pages form endpoint (Resend) |
| `assets-src/logo-matrix.png`, `scripts/make-icons.sh` | Logo source and the icon generator |

Stack: Next.js 15 (App Router, static export), TypeScript strict, Tailwind v4, React Hook Form + Zod.

## 3. Done so far
- **Phase 1:** landing page with hero, 7 service tiles, Income Tax/APIT/VAT calculators, Why Matrix, testimonials (consent-gated), insights teasers, offices, contact form, footer, mobile action bar, light/dark themes.
- **Phase 2:**
  - logo everywhere, including the favicons and OG image
  - 7 service pages, About, Contact
  - legal drafts
  - form sending via env (Web3Forms / Formspree / Cloudflare + Resend), with a mailto/WhatsApp fallback
  - SEO metadata, sitemap, robots, JSON-LD
  - consent-gated Plausible analytics

## 4. Phase 2.1 and Phase 3: done
- [x] `/client-portal` (preview dashboard, 3 tools, Client Login / Request Access / View Retainer Plans)
- [x] `/solutions` retainer plans (Request a quote until verified) and `/services` index
- [x] 301 redirects: `public/_redirects` + `vercel.json`; check with `npm run check:redirects` after a build
- [x] Insights: `content/insights/*.mdx`, `/insights`, `/insights/[slug]` (bodies are placeholders until the live text is pasted in)
- [x] Contact form v1.1 fields, +94 normalisation, "We respond within 1 business day"
- [x] Dual-write lead storage (D1 or webhook) + auto-confirmation email + retry endpoint (Cloudflare functions)
- [x] 6 Contact FAQs with FAQPage schema
- [x] Rates JSON v2025-26, WHT table, export cap, URL query-param calculator state
- [x] Analytics events `whatsapp_click`, `phone_click`, `calculator_complete`, `calculator_cta_click`, `consultation_submit`
- [x] Theme: fixed tiles, OS-following surfaces, footer Light/Dark/System toggle
- [x] JSON-LD opening hours (geo/postcode wait on Matrix)
- [x] Matrix Auditors & Co on Auditing and About
- [x] Phase 3: `/tools/*` pages, rates hub, print/share, stale-rate warning, offline service worker
- Commands: `npm test` (27 tests), `npm run build`, `npm run check:redirects`

## 4.1 Phase 3.1: Content Draft 18 Nov 2026 — done
- [x] 35 services as structured content (`src/content/services-catalog.ts`), unit-tested (13/14/8, Find Your Service codes valid)
- [x] Home: "Strategy. Solutions. Success." hero, Request a Quote / Chat on WhatsApp / Browse All Services, trust strip, 3 division cards (replace the 7 tiles), five reasons
- [x] `/services`: 3 division sections, code cards, division filter + search, Enquire → `/contact?service=<code>#quote`; OfferCatalog JSON-LD
- [x] New `/find-your-service` (4 client types) and `/how-it-works` (6 steps, HowTo JSON-LD)
- [x] About (who we are, PV 00247823, promise, Deo Matrix Group Holdings, 5 reasons), Contact (hotlines, WhatsApp, Facebook, email placeholder, 3 branches)
- [x] Offices: Mount Lavinia = head office, Trincomalee + Kalmunai branches (site.ts, JSON-LD, footer)
- [x] Form: service dropdown = 35 codes grouped by division (+ Business Solutions, Other), new optional Preferred language; old `?service=` slugs still preselect. D1 schema has `preferred_language` (run the ALTER for an existing DB)
- [x] Nav, footer, sitemap, metadata updated. The 7 `/services/<slug>` guide pages stay as guides and list their job codes. No redirect changes needed (no URLs removed)
- Not built: Careers (draft has no vacancy content), Tamil/Sinhala switch (draft "Options" #4, Phase 7), branch pages (#5)

## 5. Waiting on Matrix (search the code for `TODO(verify)` and `[`…`]` placeholders)
- **Decided 19 Nov 2026 (done):** company name "Deo Matrix (Pvt) Ltd" everywhere; email info@deomatrix.com and hours Mon–Fri 9:00–5:00 at all three offices incl. Kalmunai (JSON-LD updated; `TODO(verify)` kept, client still verifying); F15/F20/F13/F03/F06 keep "Prepare and file Form NN for your company."; Project Reports retired (page, tile, form option, sitemap removed; 301 `/services/project-reports` → `/services` in `_redirects` + `vercel.json`)
- **Still open:** confirm the hotlines/WhatsApp to publish, Kalmunai phone (`[Kalmunai phone to be confirmed]`), which branch answers which hotline, Facebook page URL (shown as plain text, no link, until set), confirm "since 2018", the five reasons and the Deo Matrix Group Holdings link, which firm signs EAR/IAR/SAR (Matrix division vs Matrix Auditors & Co), Mount Lavinia postcode, final check of email and hours
- ~~Trincomalee landline~~: the draft gives +94 26 222 7878 (now published as a hotline)
- Postcode: 10370 (Mount Lavinia) or 10350 (Attidiya)
- ~~WhatsApp number~~: draft says +94 76 2100 757 (in use; still on the draft's confirm list)
- Lat/long of all three offices
- Stats (500+, 15+, 98%) verification
- Testimonial consents
- Full WHT rate card
- List of live URLs for the redirects (legacy service URLs)
- Live text, dates and authors of the 3 insight articles (`content/insights/*.mdx`, set `migrated: true`)
- Retainer plan names, inclusions and prices (`src/content/plans.ts`)
- Contact FAQ answer sign-off (`src/content/contact-faqs.ts`)
- Official IRD worked examples for calculator sign-off, then `verifiedOn` in `src/content/rates/2025-26.json`
- Social / Google Business Profile URLs for `sameAs`
- Matrix Auditors wording
- Team and profile for About
- Web3Forms key (or Resend + Cloudflare)
- Plausible domain
- Hosting account
- Lawyer review of the legal pages

## 6. Then
Phase 4 3D water scenes → Phase 5 content and trust → Phase 6 optimise and launch. See `PHASES.md`.

## 7. Continuing with an AI assistant / developer
Give them this folder and say: *"Read START-HERE.md, PHASES.md and docs/Matrix-PRD-v1.1-Addendum.md, then continue with the next open phase. Keep the `TODO(verify)` markers and never invent business facts."*
