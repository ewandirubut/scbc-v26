# Deo Matrix — PRD v1.1 Addendum (Live-Site Audit of deomatrix.com)

Status: Mandatory additions. Everything not changed here stays as in Matrix-PRD v1.0, including the Apple-style design tokens, the 3D water scene specs, the static-text motion rules and the `verified: true` content gating.

Items marked **[CONFIRM]** need a decision or data from Matrix before launch.

---

## Section 1.2 — Business Facts (corrected)

| Item | Value |
|---|---|
| Trincomalee landline | Published as `+94 26 222 27878`, which has 10 digits and is invalid. **[CONFIRM]** the correct 9-digit number (format `+94 26 222 XXXX`) before launch. Until then it is hidden on the site. |
| Mount Lavinia office | `#52A, Attidiya, Manthrimulla Cross Rd, Mount Lavinia, Colombo`. The postcode `521010` is invalid and must be replaced with `10370` (Mount Lavinia) or `10350` (Attidiya). **[CONFIRM]** which one. |
| Colombo mobiles | `+94 76 2100 777`, `+94 76 2100 757` |
| WhatsApp Business (wa.me) | **[CONFIRM]** which one: `94762100777` or `94762100757`. Every `wa.me` deep link uses this single number. |
| Operating hours | Mon – Fri: 09:00 AM – 05:00 PM (both offices) |
| Geo coordinates | **[CONFIRM]** the exact latitude/longitude of both offices, taken from their Google Maps pins. |
| Sister firm | **Matrix Auditors & Co** shares the Trincomalee office and the deomatrix.com branding (see 3.6). |

## Section 1.4 — 90-day KPIs ↔ Events

| KPI | Event(s) |
|---|---|
| Qualified leads / month | `consultation_submit` |
| WhatsApp / call contact rate | `whatsapp_click`, `phone_click` |
| Calculator engagement | `calculator_complete` |
| Calculator → lead conversion | `calculator_cta_click` → `consultation_submit` |

## Section 1.7 / Information Architecture (revised)

```
/                      Home
/services              Services index
/services/[slug]       7 service pages (current live slugs preserved)
/solutions             Retainer Plans (Business Solutions / pricing tiers)
/client-portal         Client Portal landing (NEW, Must)
/tools/*               Tax calculators + /tools/rates (Rates Hub)
/insights              Insights index
/insights/[slug]       Articles (migrated)
/about                 About (incl. Matrix Auditors & Co)
/contact               Contact + FAQs
/privacy /terms /disclaimer
```

## Section 2.2 — Light/Dark Theme Behaviour (clarified)

1. **Page sections** use Apple-style hardcoded alternating tiles: light `#F5F5F7` and dark `#1D1D1F` (hero and nav `#000`). This is the brand rhythm and does not change with the theme.
2. **System UI surfaces** (forms, calculators, cards, legal pages and portal preview) follow the OS `prefers-color-scheme` setting by default.
3. **Manual toggle** (Light / Dark / System) sits in the footer. The visitor's choice is saved in `localStorage` and applied before paint, so the wrong theme never flashes first. A manual choice overrides the OS setting.
4. Contrast must stay at or above WCAG AA in both themes.

## Section 2.5 — Lead Capture (upgraded)

- **Dual-write:** every submission (a) is emailed to `info@deomatrix.com` and (b) is written to a persistent store: a database table (e.g. Cloudflare D1, Supabase or Airtable) or a backup webhook (e.g. Google Sheet or Make/Zapier). A submission counts as "accepted" only once the store write succeeds. If the email fails, the lead is retried from the store.
- **Auto-confirmation email** goes to the submitter: a thank-you, a summary of their request, the "We respond within 1 business day" line, and WhatsApp/phone contacts.

## Section 3.1 — Functional Requirements (additions/changes)

### FR-3 Consultation Form (revised)
Fields, matching the live contact page:

| Field | Rule |
|---|---|
| First Name* | 2–50 chars |
| Last Name* | 1–50 chars |
| Email* | RFC email |
| Phone* | `+94` format: `^\+94\d{9}$`. Local `07XXXXXXXX` input is normalised to `+94`. |
| Company Name | optional |
| Service Interested In* | the 7 services + **Business Solutions** + **Other / General Enquiry** |
| Message* | 10–2000 chars |

- The notice **"We respond within 1 business day"** sits above the submit button.
- The existing honeypot, rate limit and WhatsApp/email fallback stay.

### FR-6 Tax Calculators (exact rules)
All rules live in versioned JSON at `src/content/rates/2025-26.json`, with `version`, `effectiveFrom: "2025-04-01"`, `source` and `verifiedBy`/`verifiedOn`. Rates are never hard-coded in components.

```json
{
  "version": "2025-26.1",
  "effectiveFrom": "2025-04-01",
  "incomeTax": {
    "personalRelief": { "annual": 1800000, "monthly": 150000 },
    "slabs": [
      { "band": 1000000, "rate": 0.06 },
      { "band": 500000,  "rate": 0.18 },
      { "band": 500000,  "rate": 0.24 },
      { "band": 500000,  "rate": 0.30 },
      { "band": null,    "rate": 0.36 }
    ],
    "foreignServiceExportCap": 0.15
  },
  "apit": { "basis": "monthly", "relief": 150000, "slabsMonthly": "incomeTax.slabs / 12" },
  "vat": {
    "standardRate": 0.18,
    "registrationThreshold": { "annual": 60000000, "quarterly": 15000000 }
  }
}
```

- **Income tax:** taxable income = gross minus Rs. 1,800,000. Apply the slabs progressively (6% on the first Rs. 1M, 18% on the next Rs. 500k, 24% on the next Rs. 500k, 30% on the next Rs. 500k, 36% above Rs. 2.5M of taxable income). If the user ticks "foreign-currency service export / remittance", that income is taxed at no more than 15%.
- **APIT:** the same rules on a monthly basis (relief Rs. 150,000 and monthly bands = annual bands ÷ 12).
- **VAT:** add VAT (net × 1.18) or remove it (gross ÷ 1.18 × 0.18). A registration check warns when turnover is ≥ Rs. 60M/year or ≥ Rs. 15M/quarter.
- **Shareable state:** the inputs live in URL query parameters, e.g. `/tools/apit?income=250000&period=monthly` and `/tools/vat?amount=100000&mode=add`. The page reads them when it loads and updates them with `history.replaceState`. No backend is needed.
- **Acceptance:** results match the IRD worked examples to the rupee. **[CONFIRM]** the official IRD references used for sign-off.

### FR-7 Tax Rates Hub (addition)
Add a **Withholding Tax (WHT / AIT)** table that matches the live rate card, e.g. **interest 10%**. **[CONFIRM]** the full live list (dividends, rent, service fees, etc.), taken from the source in the same JSON (`wht: [{ "payment": "Interest", "rate": 0.10, "notes": "" }]`).

### FR-12 Client Portal page — `/client-portal` (NEW, **Must**)
- **Dashboard preview** that the visitor can interact with, using sample data labelled "Preview":
  - Compliance Score: a ring gauge
  - Active Filings: a count and a list
  - Next Deadline: a date with a countdown
  - Documents on File: a count
- **Three retainer tools**, each a tile with an icon and a one-line description: **Compliance Calendar**, **Document Vault**, **Direct Messaging**.
- **CTAs:**
  - "Client Login" goes to `https://portal.deomatrix.com/dashboard` (it opens in a new tab with `rel="noopener"`).
  - **"Request Access"** goes to the contact form with Service = Business Solutions.
  - **"View Retainer Plans"** goes to `/solutions`.

### FR-13 Retainer Plans — `/solutions` (NEW, Should)
Plan tiers with what each includes. Pricing shows as "Request a quote" unless verified figures are supplied. Each plan has a CTA that opens the form with Service = Business Solutions.

### FR-14 Insights migration (NEW, Must)
Migrate the 3 live articles into `/content/insights/*.mdx`, with their dates and authors preserved:
1. *Sri Lanka's 2025/26 Tax Changes*
2. *VAT at 18% Compliance Checklist*
3. *Choosing a Business Structure*

### FR-15 Contact FAQs (NEW, Must)
The 6 FAQs on `/contact`, with FAQPage JSON-LD:
1. Is the initial consultation free?
2. How long does company registration take? (7–10 working days)
3. Do you serve clients island-wide? (yes, digitally)
4. Are fees fixed or retainer-based?
5. Do you help with VAT registration?
6. Do you provide a custom document checklist?

## Section 3.3 — Non-functional: Analytics Event Taxonomy

The events are sent only after the visitor consents. No personal data goes into event properties.

| Event | Trigger | Properties |
|---|---|---|
| `whatsapp_click` | any `wa.me` link | `location` (hero/tile/footer/sticky/service), `service?` |
| `phone_click` | any `tel:` link | `location`, `office` (trinco/colombo) |
| `calculator_complete` | a valid result is shown | `tool` (income/apit/vat), `period?` |
| `calculator_cta_click` | "Ask an accountant" from a result | `tool` |
| `consultation_submit` | the server confirms the submission | `service`, `source_page` |

## Section 3.5 — SEO, Schema & Legacy Redirects

### 301 Legacy URL Redirect Map (Must; Phase 2 exit criterion)

| Legacy URL | New URL |
|---|---|
| `/solutions` | `/solutions` (preserved) |
| `/why-choose-us` | `/about#why-matrix` |
| `/client-portal` | `/client-portal` (preserved) |
| `/resources/insights` | `/insights` |
| `/resources/insights/*` | `/insights/:slug` (same slug) |
| existing service URLs | `/services/:slug` |

**[CONFIRM]** the full crawl of live URLs for the service URLs. The redirects live in `public/_redirects` (Cloudflare Pages) or `vercel.json`. Exit check: every live URL returns either 200 or a single 301 to a 200 page, with no redirect chains.

### JSON-LD (revised)
There is one `ProfessionalService` (an `AccountingService` subtype) per office, each with:
- `address` (corrected postcode)
- `geo.latitude` / `geo.longitude`
- `telephone`
- `openingHoursSpecification`: Mon–Fri 09:00–17:00
- `sameAs`
- `url` = `https://deomatrix.com/`

## Section 3.6 — Matrix Auditors & Co (NEW)
- The **Auditing** page states that statutory audit and assurance are delivered by **Matrix Auditors & Co**, Deo Matrix's sister firm. It shares the Trincomalee office and appears with a "Matrix Auditors & Co" credit and a link to it.
- The **About** page has a "Our firms" block with two cards (Deo Matrix and Matrix Auditors & Co) and a line explaining how they relate.
- **[CONFIRM]** the legal relationship wording and Matrix Auditors' registration details.

## Phase 2 exit criteria (additions)
- The 301 map is deployed and verified.
- `/client-portal` and `/solutions` are live.
- The 3 insights are migrated.
- Dual-write lead storage and the auto-confirmation email are tested end to end.
- The analytics events fire, and are checked in Plausible.
- The corrected contact data and JSON-LD pass the Rich Results Test.
