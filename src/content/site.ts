import { catalog, codeSlug, divisionById } from './services-catalog';
// Single source for company facts. Items with verified:false never render.
export const company = {
  legalName: 'Deo Matrix (Pvt) Ltd',
  brand: 'Deo Matrix',
  tagline: 'Strategy. Solutions. Success.',
  promise: 'Your trust, our responsibility.',
  // Content draft 18 Nov 2026. TODO(verify): draft says "confirm the hotline and WhatsApp numbers are the ones to publish".
  // Client decision 27 Nov 2026: keep PV 00247823 here (the supplied certificate is issued to S&C Business Consultants (Pvt) Ltd).
  registrationNo: 'PV 00247823',
  // Client decision 19 Nov 2026: public email info@deomatrix.com. TODO(verify): client still verifying the email.
  email: 'info@deomatrix.com',
  publicEmail: 'info@deomatrix.com' as string | null,
  publicEmailLabel: 'info@deomatrix.com',
  hotline: { label: '011 778 0838', tel: '+94117780838' },
  // Branch list supplied by Matrix, 27 Nov 2026: one main contact number for the whole firm.
  hotlines: [
    { label: '+94 11 778 0838', tel: '+94117780838' },
  ],
  whatsapp: { number: '94762100757', label: '+94 76 2100 757', verified: false },
  facebook: { name: 'Deo Matrix (Pvt) Ltd', url: 'https://www.facebook.com/share/1A1VABQ4Vv/' as string | null },
  // TODO(verify): draft asks Matrix to confirm "since 2018" and the Deo Matrix Group Holdings link before publishing.
  group: 'Deo Matrix Group Holdings',
  since: '2018',
};

export type Office = {
  id: string; name: string; type: string; street: string; locality: string; postalCode: string | null;
  phones: { label: string; tel: string | null; note?: string }[]; hours: string; hoursSchema: string | null; mapUrl: string;
  /** TODO(verify): exact lat/long from each office's Google Maps pin. null → omitted from JSON-LD. */
  geo: { latitude: number; longitude: number } | null;
  /** Map pin for the branch locator (approximate, street-level). Kept separate from `geo` so unverified
   *  coordinates never reach JSON-LD. TODO(verify): replace with each office's Google Maps pin. */
  pin: { lat: number; lng: number };
  opens: string | null; closes: string | null; days: string[];
  /** analytics office id (events.ts) */
  analyticsId: string;
};
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const wa = { label: 'WhatsApp +94 76 2100 757', tel: '+94762100757' };

// Branch list supplied by Matrix, 27 Nov 2026: addresses and one phone per office.
// Client decision 27 Nov 2026: the Mount Lavinia office is shown as Deo Matrix only (no SCBC branding).
export const offices: Office[] = [
  {
    id: 'mount-lavinia', name: 'Head office, Mount Lavinia', type: 'Head office', analyticsId: 'colombo',
    street: 'No. 52A, Pasal Mawatha, Madirimulla Road', locality: 'Mount Lavinia, Dehiwala',
    postalCode: null, // TODO(verify): 10370 (Mount Lavinia)
    phones: [{ label: 'Phone +94 76 2100 777', tel: '+94762100777' }, { label: 'Main line +94 11 778 0838', tel: '+94117780838' }, wa],
    // Client decision 19 Nov 2026: Mon–Fri 9:00–5:00 at all three offices. TODO(verify): client still verifying hours.
    hours: 'Mon – Fri, 9:00 AM – 5:00 PM', hoursSchema: 'Mo-Fr 09:00-17:00',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=52A+Pasal+Mawatha+Madirimulla+Road+Mount+Lavinia',
    pin: { lat: 6.8395, lng: 79.8810 }, geo: null, opens: '09:00', closes: '17:00', days: weekdays,
  },
  {
    id: 'trincomalee', name: 'Trincomalee branch', type: 'Branch', analyticsId: 'trinco',
    street: 'No. 135, 2nd Floor, Harbour Road', locality: 'Trincomalee', postalCode: '31000',
    phones: [{ label: 'Phone +94 76 2100 757', tel: '+94762100757' }, wa],
    hours: 'Mon – Fri, 9:00 AM – 5:00 PM', hoursSchema: 'Mo-Fr 09:00-17:00',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=135+Harbour+Road+Trincomalee',
    pin: { lat: 8.5695, lng: 81.2300 }, geo: null, opens: '09:00', closes: '17:00', days: weekdays,
  },
  {
    id: 'kalmunai', name: 'Kalmunai branch', type: 'Branch', analyticsId: 'kalmunai',
    street: 'No. 30, Temple Road', locality: 'Kalmunai 03', postalCode: null,
    phones: [{ label: 'Phone +94 76 2100 733', tel: '+94762100733' }, wa],
    hours: 'Mon – Fri, 9:00 AM – 5:00 PM', hoursSchema: 'Mo-Fr 09:00-17:00', // TODO(verify): client still verifying hours
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=30+Temple+Road+Kalmunai',
    pin: { lat: 7.4098, lng: 81.8335 }, geo: null, opens: '09:00', closes: '17:00', days: weekdays,
  },
];

// Trust gate (FR-10): renders only when verified === true AND source + owner are set.
export const stats = [
  { value: '500+', label: 'Businesses registered', verified: false, source: '', owner: '' },
  { value: '15+', label: 'Years of team experience', verified: false, source: '', owner: '' },
  { value: '98%', label: 'Client retention', verified: false, source: '', owner: '' },
  { value: '2018', label: 'Established', verified: true, source: 'Published website header and footer (“since 2018”)', owner: 'TODO: Matrix owner' },
];

// FR-8: real, consented quotes only. Homepage quotes are unconfirmed, so none are published yet.
export const testimonials: { quote: string; name: string; role: string; consented: boolean }[] = [];

export const services = [
  { slug: 'company-registration', name: 'Company Registration', tagline: 'Your business, officially started.',
    summary: 'We guide entrepreneurs and startups through registering a company in Sri Lanka: choosing the right structure, preparing the documents, filing with the Registrar of Companies and getting you ready to trade.',
    object: 'Certificate of incorporation with a wax seal, rubber stamp and fountain pen', theme: 'light' },
  { slug: 'accounting', name: 'Accounting & Bookkeeping', tagline: 'Clean books. Clear decisions.',
    summary: 'Monthly bookkeeping, management accounts and year-end financial statements for SMEs, so you always know where your business stands and stay ready for tax and audit.',
    object: 'Brass desk calculator beside an open green-ruled ledger, fountain pen and gold coins on a leather desk mat', theme: 'dark' },
  { slug: 'taxation', name: 'Taxation', tagline: 'Income tax, VAT and APIT, handled.',
    summary: 'Registration, returns and planning for income tax, VAT and APIT. We keep you compliant with Inland Revenue requirements and help you avoid penalties.',
    object: 'Tax form folder with an APPROVED rubber stamp, calculator, gold percent symbol and paper clips', theme: 'light' },
  { slug: 'auditing', name: 'Auditing', tagline: 'Independent assurance you can trust.',
    summary: 'Statutory and internal audits that give owners, banks and investors confidence in your financial statements.',
    object: 'Magnifying glass over a document stack with a red check seal, a checklist clipboard and a silver pen', theme: 'dark' },
  { slug: 'loan-proposals', name: 'Loan Proposals', tagline: 'Bank-ready proposals that get funded.',
    summary: 'Loan proposals with the projections and supporting documents lenders expect, prepared for growing businesses seeking bank finance.',
    object: 'Signed contract with a pen, a miniature house, a brass house key and coin stacks', theme: 'light' },
  { slug: 'visa-business-proposals', name: 'Visa Business Proposals', tagline: 'Business plans built for visa approval.',
    summary: 'Business plans and supporting financials prepared for visa applications that require a credible business case.',
    object: 'Open passport with visa stamps, a boarding pass, a desk globe and a leather briefcase', theme: 'light' },
] as const;

/** Consultation form options (draft: "dropdown of all 35 services grouped by division") plus the earlier extras. */
export const extraServiceOptions = [
  { slug: 'other', name: 'Other / General Enquiry' },
] as const;
export type ServiceOption = { slug: string; name: string; group: string };
export const serviceOptions: ServiceOption[] = [
  ...catalog.map((c) => ({ slug: codeSlug(c.code), name: `${c.code} · ${c.name}`, group: divisionById(c.division)!.name })),
  ...extraServiceOptions.map((e) => ({ ...e, group: 'Other' })),
];
/** Old ?service= values (Phase 2 guide pages, insight links) → the closest form option. '' = no preselection. */
export const legacyServiceOption: Record<string, string> = {
  'company-registration': 'crp', accounting: 'dfm', taxation: '', auditing: 'ear', 'loan-proposals': 'lpl',
  'visa-business-proposals': 'vpr',
};
export const resolveServiceOption = (q: string | null | undefined) => {
  if (!q) return '';
  const v = q.toLowerCase();
  if (serviceOptions.some((o) => o.slug === v)) return v;
  return legacyServiceOption[v] ?? '';
};

/** Official social profiles (supplied by Matrix, 27 Nov 2026). Rendered in the footer and as JSON-LD sameAs.
 *  TODO(verify): add the Google Business Profile URL. */
export const socials = [
  { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/share/1A1VABQ4Vv/' },
  { id: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@deomatrix777' },
  { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/company/scbcmatrix-pvt-ltd/' },
] as const;
export const sameAs: string[] = socials.map((s) => s.url);

/** Sister firm (PRD v1.1 §3.6). TODO(verify): legal relationship wording, registration details and website URL. */
export const matrixAuditors = {
  name: 'Matrix Auditors & Co',
  relationship: 'Sister firm of Deo Matrix.',
  url: null as string | null,
  registration: null as string | null,
  verified: false,
};

/** Group companies shown on /about ("Our firms"). Logos live in /public/images/firms/<slug>.webp.
 *  Accent colours are taken from each logo. Content supplied by Matrix, 25 Nov 2026. */
export type GroupFirm = { slug: string; name: string; eyebrow: string; body: string; accent: string };
export const groupFirms: GroupFirm[] = [
  { slug: 'deo', name: 'Deo Matrix (Pvt) Ltd', eyebrow: 'Primary business organisation', accent: '#1D1D1F',
    body: 'Founded by Mr. Salashian Deo, focusing on corporate development, professional services, financial solutions and business innovation.' },
  { slug: 'scbc', name: 'S&C Business Consultants (Pvt) Ltd', eyebrow: 'Accounting and consultancy', accent: '#D4202A',
    body: 'Accounting, taxation, financial management, corporate secretarial services, corporate legal service coordination and business consultancy.' },
  { slug: 'hezron', name: 'Hezron Exports (Pvt) Ltd', eyebrow: 'International trade', accent: '#1E8FD6',
    body: 'International gemstone trading, imports, exports and commercial development.' },
  { slug: 'mytax', name: 'Matrix MyTax Digital Solutions (Pvt) Ltd', eyebrow: 'Financial technology', accent: '#A8812F',
    body: 'Financial technology, digital taxation, automated tax management and digital financial solutions.' },
  { slug: 'edson', name: 'Edson Voltx (Pvt) Ltd', eyebrow: 'Commercial operations', accent: '#1F3A8F',
    body: 'Commercial operations, business development and strategic business opportunities.' },
];

export const focusAreas: string[] = [
  'Entrepreneurship and Business Development',
  'Corporate Strategy and Management',
  'Accounting and Financial Management',
  'Individual and Corporate Taxation',
  'Corporate Consultancy and Regulatory Compliance',
  'Corporate Legal Service Coordination',
  'International Trade and Export Development',
  'Financial Technology and Digital Tax Solutions',
  'Business Process Automation',
  'Innovation and Intellectual Property Development',
  'Strategic Partnerships and International Business Expansion',
];

export const responseTime ='We respond within 1 business day';

export const waLink = (msg: string) => `https://wa.me/${company.whatsapp.number}?text=${encodeURIComponent(msg)}`;

// Canonical site URL for metadata, sitemap and JSON-LD. Override with NEXT_PUBLIC_SITE_URL.
// TODO(verify): confirm the production domain (assumed from the info@deomatrix.com email address).
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://deomatrix.com').replace(/\/$/, '');
export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);
