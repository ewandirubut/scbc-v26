// Service page content (FR-2). Plain-language and general on purpose.
// TODO(verify): Matrix must confirm steps, document checklists and FAQ answers per service (PRD 3.2: "supplied by Matrix").
// No pricing is shown: PRD FR-2 says "Request a quote" until Matrix supplies prices.
export type ServiceDetail = {
  metaDescription: string;
  whatItIs: string;
  whoFor: string[];
  steps: { title: string; body: string }[];
  documents: string[];
  faqs: { q: string; a: string }[];
  whatsapp: string;
};

export const serviceDetails: Record<string, ServiceDetail> = {
  'company-registration': {
    metaDescription: 'Register a company in Sri Lanka with Deo Matrix: structure advice, documents and filing with the Registrar of Companies. Offices in Mount Lavinia, Trincomalee and Kalmunai.',
    whatItIs: 'We help you choose the right business structure, prepare the incorporation documents and file them with the Registrar of Companies, so you can open a bank account and start trading with confidence.',
    whoFor: ['First-time entrepreneurs', 'Startups moving from an informal business to a company', 'Sole proprietors and partnerships ready to incorporate'],
    steps: [
      { title: 'Free consultation', body: 'We discuss your plans and recommend a structure that fits.' },
      { title: 'Name and documents', body: 'We check the proposed name and prepare the incorporation forms and articles.' },
      { title: 'Filing', body: 'We submit the application to the Registrar of Companies and follow it up.' },
      { title: 'Ready to trade', body: 'You receive your incorporation documents and guidance on tax registration next steps.' },
    ],
    documents: ['National identity card or passport copies of directors and shareholders', 'Proposed company names (more than one is helpful)', 'Registered office address', 'Details of share capital and shareholding', 'Contact details of the company secretary, if already appointed'],
    faqs: [
      { q: 'Which business structure should I choose?', a: 'It depends on your plans, liability and funding needs. We explain the options in plain language during the consultation.' },
      { q: 'Can you help after registration?', a: 'Yes. We can also handle tax registration, bookkeeping and annual compliance so you have one point of contact.' },
      { q: 'How long does registration take?', a: 'Timing depends on name approval and the Registrar’s processing. We give you an estimate once we review your details.' },
    ],
    whatsapp: "Hello Matrix, I'd like to register a company. Can you help?",
  },
  accounting: {
    metaDescription: 'Bookkeeping, management accounts and year-end financial statements for Sri Lankan SMEs by Deo Matrix.',
    whatItIs: 'Regular, accurate bookkeeping and clear financial reports, so you always know where your business stands and are ready for tax filings, bank requests and audit.',
    whoFor: ['SME owners who want reliable monthly numbers', 'Growing businesses preparing for audit or bank finance', 'Companies that need year-end financial statements'],
    steps: [
      { title: 'Review', body: 'We look at your current records, systems and reporting needs.' },
      { title: 'Set up', body: 'We agree a chart of accounts, a document routine and a reporting schedule.' },
      { title: 'Monthly bookkeeping', body: 'We record transactions, reconcile accounts and prepare management reports.' },
      { title: 'Year end', body: 'We prepare financial statements ready for tax and audit.' },
    ],
    documents: ['Bank statements', 'Sales invoices and receipts', 'Purchase bills and expense receipts', 'Payroll records', 'Previous financial statements, if any'],
    faqs: [
      { q: 'Do I need accounting software?', a: 'Not necessarily. We can work with your existing records and recommend software if it would help.' },
      { q: 'Can you take over from my current bookkeeper?', a: 'Yes. We review the existing records first so the handover is clean.' },
      { q: 'How often will I get reports?', a: 'We agree a schedule that suits your business, typically monthly or quarterly.' },
    ],
    whatsapp: "Hello Matrix, I'd like to know more about Accounting & Bookkeeping.",
  },
  taxation: {
    metaDescription: 'Income tax, VAT and APIT registration, returns and planning for Sri Lankan businesses and individuals by Deo Matrix.',
    whatItIs: 'Help with income tax, VAT and APIT: registration, returns, payments and planning, so you meet Inland Revenue Department requirements and avoid penalties.',
    whoFor: ['SMEs and companies with income tax and VAT obligations', 'Employers responsible for APIT', 'Individual taxpayers who want their return done right'],
    steps: [
      { title: 'Assess', body: 'We review your income, turnover and current registrations.' },
      { title: 'Register', body: 'We handle any registrations you need with the IRD.' },
      { title: 'File', body: 'We prepare and submit returns on time and tell you what to pay.' },
      { title: 'Plan ahead', body: 'We flag changes in rates and rules that affect you.' },
    ],
    documents: ['Taxpayer Identification Number (TIN), if registered', 'Financial statements or income records for the year', 'Sales and purchase records (for VAT)', 'Payroll records (for APIT)', 'Previous tax returns and IRD correspondence'],
    faqs: [
      { q: 'Do I need to register for VAT?', a: 'VAT registration is generally required once taxable supplies pass the IRD threshold. Use our income tax calculator for an estimate, then ask us to confirm your position.' },
      { q: 'What is APIT?', a: 'Advance Personal Income Tax is deducted by employers from employees’ pay each month and paid to the IRD.' },
      { q: 'Can you deal with the IRD for me?', a: 'Yes. We can handle filings and correspondence on your behalf.' },
    ],
    whatsapp: "Hello Matrix, I'd like help with tax (income tax, VAT or APIT).",
  },
  auditing: {
    metaDescription: 'Statutory and internal audits for Sri Lankan companies by Deo Matrix, giving owners, banks and investors confidence.',
    whatItIs: 'Independent statutory and internal audits that test your financial statements and controls, giving owners, banks and investors confidence in your numbers.',
    whoFor: ['Companies that need a statutory audit', 'Businesses applying for bank finance', 'Owners who want an internal review of controls'],
    steps: [
      { title: 'Scope', body: 'We agree the type of audit, timing and what we need from you.' },
      { title: 'Fieldwork', body: 'We review records, test transactions and discuss findings as we go.' },
      { title: 'Report', body: 'We issue our report with clear recommendations.' },
    ],
    documents: ['Draft financial statements', 'General ledger and trial balance', 'Bank statements and reconciliations', 'Fixed asset and stock records', 'Minutes, contracts and loan agreements'],
    faqs: [
      { q: 'Does my company need an audit?', a: 'It depends on your company type and circumstances. We can review your situation and explain the requirement.' },
      { q: 'How long does an audit take?', a: 'It depends on the size of the business and how ready the records are. We agree a timeline at the start.' },
      { q: 'Can you also prepare the accounts?', a: 'We can help with bookkeeping and year-end accounts. We will explain how we keep audit work independent.' },
    ],
    whatsapp: "Hello Matrix, I'd like to know more about Auditing.",
  },
  'loan-proposals': {
    metaDescription: 'Bank loan proposals with financial projections and supporting documents for growing Sri Lankan businesses, by Deo Matrix.',
    whatItIs: 'A clear, well-supported loan proposal with the financial projections and documents lenders expect, prepared so your application is complete and easy to assess.',
    whoFor: ['Growing businesses seeking bank finance', 'Owners expanding premises, equipment or stock', 'Startups preparing their first funding request'],
    steps: [
      { title: 'Understand the need', body: 'We discuss how much you need, what for and which lender you plan to approach.' },
      { title: 'Gather information', body: 'We collect your financial history and business details.' },
      { title: 'Build projections', body: 'We prepare cash flow, profit and repayment projections.' },
      { title: 'Finalise', body: 'We put the proposal together and walk you through it before you submit.' },
    ],
    documents: ['Business registration documents', 'Recent financial statements', 'Bank statements', 'Quotations for the assets or project to be financed', 'Details of existing loans and collateral'],
    faqs: [
      { q: 'Do you guarantee loan approval?', a: 'No. Lending decisions are made by the bank. We make sure your proposal is complete and clearly presented.' },
      { q: 'Which banks do you work with?', a: 'We prepare proposals for the lender you choose and follow its requirements.' },
      { q: 'Can you update an existing proposal?', a: 'Yes. We can review and strengthen a proposal you have already started.' },
    ],
    whatsapp: "Hello Matrix, I'd like help preparing a loan proposal.",
  },
  'visa-business-proposals': {
    metaDescription: 'Business plans and supporting financials for visa applications that need a credible business case, prepared by Deo Matrix.',
    whatItIs: 'A business plan and supporting financial projections prepared for visa applications that require a credible, well-documented business case.',
    whoFor: ['Applicants for business, investor or entrepreneur visas', 'Business owners relocating or expanding abroad'],
    steps: [
      { title: 'Requirements', body: 'We review what the visa route asks for in a business plan.' },
      { title: 'Your plan', body: 'We work with you on the business model, market and operations.' },
      { title: 'Financials', body: 'We prepare projections and supporting financial information.' },
      { title: 'Review', body: 'We finalise the document with you before you submit it.' },
    ],
    documents: ['Passport copy', 'Details of the visa route or the guidance you received', 'Your business idea and experience', 'Evidence of funds or investment', 'Existing business financial statements, if any'],
    faqs: [
      { q: 'Do you provide immigration advice?', a: 'No. We prepare the business plan and financials. Please consult a licensed immigration adviser for visa advice.' },
      { q: 'Can you guarantee a visa?', a: 'No. Visa decisions are made by the relevant authorities. We focus on a clear, credible business case.' },
      { q: 'Which countries do you prepare plans for?', a: 'Tell us your destination and visa route and we will confirm whether we can help.' },
    ],
    whatsapp: "Hello Matrix, I'd like help with a visa business proposal.",
  },
};
