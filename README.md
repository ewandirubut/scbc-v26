# Deo Matrix: website (Phase 2.1 + Phase 3: tools hub, no 3D yet)

Next.js 15 (App Router) + TypeScript (strict) + Tailwind CSS v4, per PRD Part 3.3. Static export (`out/`), so it deploys to Cloudflare Pages or Vercel as plain files.

## Run in VS Code
1. Install Node.js 22 LTS (tests use `--experimental-strip-types`, Node 22.6+). Open this folder in VS Code and accept the recommended extensions.
2. `cp .env.example .env.local` (optional: everything works without it; the form falls back to email).
3. In the terminal:
   ```bash
   npm install
   npm run dev
   ```
4. Open http://localhost:3000. Or press **F5** and pick "Next.js: dev server" / "Next.js: full stack".

## Scripts
- `npm run dev`: dev server
- `npm run build`: production static build to `out/`
- `npm start`: serve `out/`
- `npm test`: tax calculator + form payload unit tests

## Pages
`/`, `/services` (35 job codes by division, `#corporate-legal` / `#income-tax` / `#accounts-assurance` / `#<code>`), `/find-your-service`, `/how-it-works`, `/services/{company-registration,accounting,taxation,auditing,loan-proposals,visa-business-proposals}`, `/solutions`, `/client-portal`, `/tools`, `/tools/{income-tax,apit,vat,rates}`, `/insights`, `/insights/[slug]`, `/about` (incl. `#why-matrix`, `#our-firms`), `/contact` (incl. FAQs), `/privacy`, `/terms`, `/tool-disclaimer`, `/offline`, `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, 404.

## Phase 2.1 / 3 additions
- **Rates:** `src/content/rates/2025-26.json` (PRD v1.1 FR-6 shape: `version`, `effectiveFrom`, `reviewBy`, `verifiedBy`/`verifiedOn`, slabs, 15% export cap, VAT thresholds, `wht[]`). Import via `@/content/rates`. APIT = annual slabs ÷ 12 with Rs. 150k relief. Set `verifiedOn` after Matrix sign-off; the stale/unverified warning disappears until `reviewBy` passes.
- **Calculators:** state lives in the URL (`/tools/apit?income=250000&period=monthly`, `/tools/vat?amount=100000&mode=add`), updated with `history.replaceState`. Band breakdown, print / save as PDF, copy link, VAT registration check.
- **Offline:** `public/sw.js` (registered in production) caches the tools pages and static chunks.
- **Insights:** Markdown in `content/insights/*.mdx` (frontmatter: title, slug, category, excerpt, date, author, legacyUrl, migrated), rendered at build time with `marked` (no client JS). The 3 bodies are placeholders until the live text is pasted in (`migrated: false`).
- **Redirects:** `public/_redirects` (Cloudflare) and `vercel.json` (Vercel). `npm run check:redirects` after a build verifies targets exist and there are no chains. Security headers: `public/_headers` / `vercel.json`.
- **Theme:** section tiles are fixed brand colours; UI surfaces follow the OS; footer Light/Dark/System toggle saved in `localStorage` (`matrix-theme`) and applied by an inline head script before paint.
- **Lead dual-write:** `src/lib/lead-server.ts` (store first → email Matrix → auto-confirm submitter → retry from store; unit-tested), `functions/api/consultation.ts`, `functions/api/lead-retry.ts`, `functions/_lib/{store,mail}.ts`, D1 schema in `functions/_lib/schema.sql`.

## Where things live
- `src/app/`: routes. `services/[slug]/page.tsx` renders every service page from content.
- `src/content/site.ts`: company facts, offices, services, stats (`verified` gate), testimonials (consent gate), `siteUrl`.
- `src/content/services-catalog.ts`: the 35 job codes (code, name, one line, division), divisions, Find Your Service groups, How It Works steps, Why Choose, trust strip, guide→code map. Form options and `?service=<code>` come from here.
- `src/content/service-details.ts`: per-service what/who/steps/documents/FAQs/WhatsApp message.
- `src/content/rates.json`: versioned tax rates. Never hard-code rates.
- `src/lib/lead.ts`: form provider config + payload builder (unit-tested). `src/lib/analytics.ts`: consent-gated Plausible. `src/lib/seo.ts`: per-page metadata + JSON-LD.
- `src/components/`: Header, Footer, Logo, ContactForm, ConsentBanner, OfflineBanner, MobileBar, OfficeCards, PageShell, LegalPage, TaxTools, ServiceVisual.
- `functions/api/consultation.ts`: optional Cloudflare Pages Function (Resend email, Turnstile, KV rate limit).
- `assets-src/logo-matrix.png`: original logo. Derived files in `public/` (see below).

## Logo and icons
The official mark was trimmed and traced to a vector (`potrace`). The header, footer and hero use an inline SVG (`src/components/logo-path.ts`) that takes `currentColor`, so it is white on the dark nav and near-black on light surfaces. Generated files in `public/`: `logo-mark.svg`, `logo-mark-white.svg`, `logo-mark.png` (transparent), `favicon.ico` (16/32/48), `favicon.svg` (switches colour for dark tabs), `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `og-image.png` (1200×630). The logo is monochrome, so the PRD's blue accent (#0071E3 / #2997FF) stays unchanged. To regenerate them, run `scripts/make-icons.sh` (needs ImageMagick 6 and potrace).

## Form delivery (FR-3)
A static site can't send email by itself, so choose one option and set it in `.env.local` or the host's build environment (see `.env.example`):

| Option | Env vars | Notes |
|---|---|---|
| None (default) | none | Opens a prefilled email to info@deomatrix.com |
| **Web3Forms** (simplest) | `NEXT_PUBLIC_FORM_PROVIDER=web3forms`, `NEXT_PUBLIC_WEB3FORMS_KEY=…` | Create a free access key at web3forms.com using info@deomatrix.com |
| Formspree | `NEXT_PUBLIC_FORM_PROVIDER=formspree`, `NEXT_PUBLIC_FORM_ENDPOINT=https://formspree.io/f/…` | Form must deliver to info@deomatrix.com |
| Own endpoint (**PRD v1.1 spec, recommended**) | `NEXT_PUBLIC_FORM_PROVIDER=custom`, `NEXT_PUBLIC_FORM_ENDPOINT=/api/consultation`, optional `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Deploy on Cloudflare Pages. Bind D1 as `DB` (run `functions/_lib/schema.sql`) or set `LEAD_WEBHOOK_URL`; set `RESEND_API_KEY`, `LEAD_FROM`, `LEAD_TO`, `CONTACT_WHATSAPP`, `CONTACT_PHONE`, `RETRY_TOKEN`, optional `TURNSTILE_SECRET`, `ALLOWED_ORIGIN`, KV `RATE_LIMIT`. Dual-write + auto-confirmation. Schedule `POST /api/lead-retry` (Bearer `RETRY_TOKEN`) every 15 min. |

With Web3Forms/Formspree, set `NEXT_PUBLIC_LEAD_WEBHOOK` for the backup store (written first). All options keep the honeypot, a 60 s client-side cooldown, and a WhatsApp/email fallback message if sending fails. The service is preselected on each service page. After setup, send a test lead and confirm it arrives at info@deomatrix.com.

## Analytics
Set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` (and optionally `NEXT_PUBLIC_PLAUSIBLE_SRC`). With it set, a consent banner appears; Plausible loads only after **Accept**. Events (PRD v1.1 §3.3, `src/lib/events.ts`): `whatsapp_click` {location, service?}, `phone_click` {location, office}, `calculator_complete` {tool, period?}, `calculator_cta_click` {tool}, `consultation_submit` {service, source_page}. Locations come from the link's context or a `data-loc` attribute; no personal data is sent. In Plausible, add each as a custom goal. Without the variable there is no banner and no script.

## SEO
Per-page title/description/canonical/OG/Twitter tags, `sitemap.xml`, `robots.txt` (set `NEXT_PUBLIC_NOINDEX=1` on staging), JSON-LD (Organization + AccountingService/ProfessionalService for each office, plus Service, FAQPage and BreadcrumbList on service pages). Set `NEXT_PUBLIC_SITE_URL` to the production domain.

## Open TODOs before launch (search the code for `TODO(verify)`)
Trincomalee landline (published number has an extra digit), WhatsApp line, Mount Lavinia postcode, map coordinates, production domain, 500+/15+/98% stats, testimonial consent, rate sign-off, service steps/documents/FAQs sign-off, company profile and team for About, privacy retention period, counsel review of legal pages.
