// Matrix Website Content Draft, 18 Nov 2026: the approved job-code register (24 Sept 2026), 35 services in 3 divisions.
// Copy is pasted as written in the draft. Codes are the public reference clients quote when they enquire.
// F15, F20, F13, F03 and F06 keep the generic draft line "Prepare and file Form NN for your company." (client decision 19 Nov 2026).
// No fees are shown anywhere (draft rule: "Show no fees").

export type DivisionId = 'corporate-legal' | 'income-tax' | 'accounts-assurance';
export type Division = { id: DivisionId; name: string; shortName: string; intro: string; card: string; theme: 'light' | 'dark'; visual: string; relatedGuides: string[] };
export type CatalogService = { code: string; name: string; description: string; division: DivisionId };

export const divisions: Division[] = [
  { id: 'corporate-legal', name: 'Corporate Legal Division', shortName: 'Corporate Legal', theme: 'light', visual: 'company-registration',
    intro: 'Company formation, tax registrations and company-law filings, handled end to end.',
    card: 'Register your company, complete tax registrations and keep your filings in order.', relatedGuides: ['company-registration'] },
  { id: 'income-tax', name: 'Income Tax Division', shortName: 'Income Tax', theme: 'dark', visual: 'taxation',
    intro: 'Returns and filings for companies, societies and individuals.',
    card: 'Accurate, on-time returns for companies, societies and individuals.', relatedGuides: ['taxation'] },
  { id: 'accounts-assurance', name: 'Accounts & Assurance Division', shortName: 'Accounts & Assurance', theme: 'light', visual: 'accounting',
    intro: 'Bookkeeping, financial statements, audits and finance-related reports.',
    card: 'Bookkeeping, financial statements, audits and finance reports.', relatedGuides: ['accounting', 'auditing', 'loan-proposals', 'visa-business-proposals'] },
];

const s = (division: DivisionId, code: string, name: string, description: string): CatalogService => ({ code, name, description, division });

export const catalog: CatalogService[] = [
  // Corporate Legal (13)
  s('corporate-legal', 'CRP', 'Private Limited Company Registration', 'Name approval, constitution documents and Registrar filings through to your Certificate of Incorporation.'),
  s('corporate-legal', 'CRG', 'Guarantee Limited Registration', 'Set up a company limited by guarantee, from name approval to registration.'),
  s('corporate-legal', 'CTR', 'Corporate Tax Registration', 'Register your company with the tax authority for corporate income tax.'),
  s('corporate-legal', 'ITR', 'Income Tax Registration', 'Register an individual or entity for income tax and obtain your tax profile.'),
  s('corporate-legal', 'VTR', 'VAT Registration', 'Register your business for VAT.'),
  s('corporate-legal', 'CUR', 'Customs Registration', 'Register your business for import and export activity.'),
  s('corporate-legal', 'SEC', 'Resolutions, Meeting & Coordination for Appointed Company', 'Company secretarial support: agendas, resolutions, minutes and meeting coordination.'),
  s('corporate-legal', 'F15', 'Form 15 Application', 'Prepare and file Form 15 for your company.'),
  s('corporate-legal', 'F20', 'Form 20 Application', 'Prepare and file Form 20 for your company.'),
  s('corporate-legal', 'F13', 'Form 13 Application', 'Prepare and file Form 13 for your company.'),
  s('corporate-legal', 'F03', 'Form 03 Application', 'Prepare and file Form 03 for your company.'),
  s('corporate-legal', 'F06', 'Form 06 Application', 'Prepare and file Form 06 for your company.'),
  s('corporate-legal', 'STR', 'Share Transfer Application', 'Document and file a transfer of shares between shareholders.'),
  // Income Tax (14)
  s('income-tax', 'CTFR', 'Profit / Loss Report required Company', 'Corporate tax filing for companies that need a profit and loss report.'),
  s('income-tax', 'CTFN', 'No operation Company', 'Tax filing for companies with no operations in the period.'),
  s('income-tax', 'CTFV', 'VAT Regd Company', 'Corporate tax filing for VAT-registered companies.'),
  s('income-tax', 'CTFG', 'Guarantee Limited Company', 'Tax filing for companies limited by guarantee.'),
  s('income-tax', 'CTFS', 'Association, Society & Committee', 'Tax filing for associations, societies and committees.'),
  s('income-tax', 'VTF', 'VAT Filing', 'Periodic VAT returns prepared and filed on time.'),
  s('income-tax', 'STF', 'SSCL Filing', 'Social Security Contribution Levy returns.'),
  s('income-tax', 'WTF', 'WHT Filing', 'Withholding tax returns.'),
  s('income-tax', 'ITFA', 'Self Employed/ Self Assessed', 'Income tax return for self-employed and self-assessed individuals.'),
  s('income-tax', 'ITFPP', 'Emp Income with Business/ Investment Income', 'Return for employees who also earn business or investment income.'),
  s('income-tax', 'ITFP', 'Emp Income only', 'Return for employees with employment income only.'),
  s('income-tax', 'ITFB', 'DS Office Regd Businesses', 'Return for businesses registered at the Divisional Secretariat.'),
  s('income-tax', 'ITFD', 'All Company Directors', 'Return for company directors.'),
  s('income-tax', 'ITFC', 'Government Staff, Pensioners, Senior Citizens, Nil Tax Payers', 'Return for government staff, pensioners, senior citizens and nil-tax payers.'),
  // Accounts & Assurance (8)
  s('accounts-assurance', 'DFM', 'Daily Finance & Monitoring', 'Ongoing bookkeeping and regular financial monitoring reports.'),
  s('accounts-assurance', 'FSP', 'Financial Statement Preparation', 'Year-end financial statements prepared from your records.'),
  s('accounts-assurance', 'EAR', 'External Audit Report', 'Independent audit of your financial statements.'),
  s('accounts-assurance', 'IAR', 'Internal Audit Report', 'Review of your internal controls and processes with findings and recommendations.'),
  s('accounts-assurance', 'SAR', 'Society Audit Report', 'Audit reports for societies and associations.'),
  s('accounts-assurance', 'VPR', 'Visa Purpose Report', 'Financial report supporting a visa application.'),
  s('accounts-assurance', 'LPL', 'Loan Proposal', 'Loan proposal prepared for your lender, with projections and supporting figures.'),
  s('accounts-assurance', 'LPR', 'Loan Purpose Report', 'Report explaining the purpose of a loan, for your lender.'),
];

export const registerDate = '24 Sept 2026';
export const codeSlug = (code: string) => code.toLowerCase();
export const byCode = (code: string) => catalog.find((c) => c.code === code.toUpperCase());
export const divisionById = (id: string) => divisions.find((d) => d.id === id);
export const servicesIn = (id: DivisionId) => catalog.filter((c) => c.division === id);
export const divisionHref = (id: DivisionId) => `/services#${id}`;
export const codeHref = (code: string) => `/services#${codeSlug(code)}`;
export const enquireHref = (code: string) => `/contact?service=${codeSlug(code)}#quote`;

/** Find Your Service (draft section "Find Your Service"). */
export const clientGroups = [
  { id: 'individual', label: 'Individual or professional', needs: 'Tax registration and yearly returns, visa or loan reports',
    codes: ['ITR', 'ITFA', 'ITFPP', 'ITFP', 'ITFB', 'ITFD', 'ITFC', 'VPR', 'LPR'] },
  { id: 'starting', label: 'Starting a company', needs: 'Register the company, then its tax accounts',
    codes: ['CRP', 'CTR', 'ITR', 'VTR', 'CUR'] },
  { id: 'running', label: 'Running a company', needs: 'Filings, secretarial work, tax returns, accounts and audit',
    codes: ['SEC', 'F15', 'F20', 'F13', 'F03', 'F06', 'STR', 'CTFR', 'CTFN', 'CTFV', 'VTF', 'STF', 'WTF', 'DFM', 'FSP', 'EAR', 'IAR', 'LPL'] },
  { id: 'society', label: 'Society, association or committee', needs: 'Registration, tax filing and audit',
    codes: ['CRG', 'CTFG', 'CTFS', 'SAR'] },
] as const;

/** How It Works (draft section "How It Works"). */
export const journeySteps = [
  { title: 'Enquire', body: 'Scan our QR service menu or visit the website, choose your service, and send an enquiry by WhatsApp, email or the website form.' },
  { title: 'Quote', body: 'We review your requirements and send a quotation.' },
  { title: 'Confirm', body: 'An advance payment confirms your assignment.' },
  { title: 'We get to work', body: 'Your job goes to the right division (tax, audit, accounting or corporate). We tell you what information we need and keep you updated.' },
  { title: 'Quality review', body: 'A senior reviewer checks accuracy and compliance. You approve before we finalise.' },
  { title: 'Delivery and support', body: 'You receive your final documents and invoice, with feedback and support afterwards.' },
];

/** Why Choose Matrix (draft). TODO(verify): draft asks Matrix to confirm the five reasons before publishing. */
export const whyChoose = [
  { title: 'Qualified and experienced professionals', body: 'Accounting, audit, tax and advisory specialists committed to quality and value.' },
  { title: 'One-stop business solutions', body: 'Registration, taxation, accounting, audit, compliance and advisory with one partner.' },
  { title: 'Accuracy and compliance', body: 'Strict attention to accuracy and to the laws and regulations that apply to you.' },
  { title: 'Timely delivery', body: 'Structured workflows built around statutory deadlines.' },
  { title: 'A long-term partner', body: 'Integrity, confidentiality and consistent, measurable results.' },
];

export const trustStrip = ['Qualified professionals', 'Accuracy and compliance focus', 'Timely delivery', 'Confidentiality'];

/** Legacy service guide pages (Phase 2) → the job codes they cover. Project Reports was retired (19 Nov 2026; 301 → /services). */
export const guideCodes: Record<string, string[]> = {
  'company-registration': ['CRP', 'CRG', 'SEC', 'F15', 'F20', 'F13', 'F03', 'F06', 'STR'],
  accounting: ['DFM', 'FSP'],
  taxation: ['CTR', 'ITR', 'VTR', 'CTFR', 'CTFN', 'CTFV', 'CTFG', 'CTFS', 'VTF', 'STF', 'WTF', 'ITFA', 'ITFPP', 'ITFP', 'ITFB', 'ITFD', 'ITFC'],
  auditing: ['EAR', 'IAR', 'SAR'],
  'loan-proposals': ['LPL', 'LPR'],
  'visa-business-proposals': ['VPR'],
};
