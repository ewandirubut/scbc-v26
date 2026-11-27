# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Next.js dev server
npm run build        # Static export → out/
npm start            # Serve the static output (npx serve out)
npm run lint         # ESLint via next lint
npm run test         # Run all tests (Node built-in test runner, no Jest)
npm run check:redirects  # Validate redirect rules
npm run i18n:check       # Every published language has every string

# Run a single test file:
node --test --experimental-strip-types src/lib/calc-state.test.ts
```

Tests live alongside their modules (`src/lib/*.test.ts`). The runner uses Node's built-in `--test` flag with `--experimental-strip-types`.

## Architecture

### Deployment model

Next.js 15 with `output: 'export'` — the entire site compiles to static HTML in `out/`. It deploys to **Cloudflare Pages** as plain files. There is no Next.js server at runtime.

API routes are **Cloudflare Pages Functions** in `/functions/` (not in `src/app/api/`):
- `functions/api/consultation.ts` — contact/lead form (dual-write to D1 + Resend email)
- `functions/api/lead-retry.ts` — retry endpoint
- `functions/_lib/` — shared helpers for storage (D1 / webhook) and email (Resend)

### Content layer

`src/content/` is the single source of truth for all business data. Never hardcode business facts in components.

- **`site.ts`** — company identity, offices, stats, testimonials. Stats render only when `verified: true` AND `source` + `owner` are set (trust gate). Fields marked `TODO(verify)` need client sign-off before the site goes live.
- **`services-catalog.ts`** — 35 services in 3 divisions (`DivisionId`: `corporate-legal`, `income-tax`, `accounts-assurance`), journey steps, whyChoose. `codeSlug()` converts service codes like `CRP` to URL-safe slugs.

### CSS architecture

All CSS lives in `src/styles/globals.css` — no CSS modules, no CSS-in-JS. Tailwind 4 provides utilities; custom CSS classes name components. Key conventions:

| Prefix | Used for |
|--------|----------|
| `s-white`, `s-black`, `s-gray` | Section background variants |
| `mn-*` | Navbar (Header.tsx) |
| `d3-*` | DocsToDashboard scroll scene |
| `container-x` | Centered content column: `max-width: 1120px`, `margin-inline: auto`, `padding-inline: 32px` |

Most components (WaterCarousel, CurvedTheatre, DocsToDashboard, GuidesTabs and others) embed scoped CSS via an inline `<style>` tag rather than globals.css — this keeps complex animation state self-contained.

### Languages (i18n)

English lives at the root (`/about`); Tamil, Sinhala, Hindi, German and French live under a prefix (`/ta/about`, `/si`, `/hi`, `/de`, `/fr`), built from `src/app/[lang]/`.

- `src/i18n/config.ts`: locales, `readyRoutes` (which routes are published in which language), `localize()` for internal links and `switchHref()` for the picker. Untranslated routes link to the English page.
- `src/i18n/messages/<lang>.json`: translations keyed by the **English text itself**, grouped by namespace (`common`, `home`). A missing key falls back to English.
- Server components and pages: `const { t, L, dict } = getT(lang, ['common', 'home'])` from `src/i18n/server.ts` (never import it in a `'use client'` file). Client components: `const { t, L } = useT()` from `src/i18n/client.tsx`, fed by the page's `<I18nProvider lang dict>`.
- Page bodies live in `src/views/*View.tsx` and take `lang`; `src/app/<route>/page.tsx` renders the English one, `src/app/[lang]/<route>/page.tsx` the others.
- `src/i18n/chrome.ts` holds the strings for the root-layout banners (consent, offline).
- To translate a new route: wrap its text in `t()`/`L()`, add its files to `scripts/i18n-check.ts`, add the translations, add the route to `readyRoutes`, create `src/app/[lang]/<route>/page.tsx`. `npm run i18n:check` must pass.
- WhatsApp pre-filled messages stay in English on purpose (the team reads them).

### Navigation

`src/lib/nav.ts` → `primaryNav` drives both desktop pill links and the mobile sheet. Changing the nav means editing this file only.

### Scroll reveal

`src/components/Reveal.tsx` is mounted once in the root layout. It attaches `IntersectionObserver` to elements matching `.reveal` and sections matching `.s-reveal`, adding `.in` / `.s-in` when they enter the viewport. Uses `rootMargin: '0px 0px 15% 0px'` so reveals fire before an element reaches the visible edge.

### Form flow

ContactForm uses react-hook-form + Zod and POSTs to the Cloudflare Pages Function endpoint. The TIN application (ItrApplicationForm) is sent to Matrix on WhatsApp, not to an endpoint. `src/lib/lead-server.ts` contains the shared schema and validation used by both the browser and the function; `src/lib/lead.ts` has the client-side fetch logic.

### Environment variables (Cloudflare Pages dashboard)

| Variable | Purpose |
|----------|---------|
| `RESEND_API_KEY` | Email delivery (required) |
| `DB` | D1 binding for lead storage (required, or use `LEAD_WEBHOOK_URL`) |
| `LEAD_TO` / `LEAD_FROM` | Email recipients |
| `TURNSTILE_SECRET` | Cloudflare Turnstile bot protection (optional) |
| `RATE_LIMIT` | KV binding for rate limiting (optional) |
| `NEXT_PUBLIC_FORM_PROVIDER` / `NEXT_PUBLIC_FORM_ENDPOINT` | Front-end form config |

### Public assets

- `/public/images/posters/<slug>.webp` — fallback poster images
- `/public/videos/<division-id>.mp4` — portrait (9:16) videos for the Home 3D carousel (WaterCarousel). Keep each under ~1.5 MB (720px wide, H.264 CRF 27, no audio, faststart).

`_archive/` holds retired components, endpoints and assets (and the original full-size videos). It is excluded from the build; delete it once nothing there is needed.
