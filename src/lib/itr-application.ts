// Taxpayer registration application (Individual & Proprietorship).
// Pure helpers for the digital version of the ITR application PDF: no imports, so `node --test` can load this file directly.

export const SALUTATIONS = ['Rev.', 'Prof.', 'Dr.', 'Mr.', 'Ms.'] as const;
export const GENDERS = ['Male', 'Female'] as const;
export const LANGUAGES = ['Sinhala', 'Tamil', 'English'] as const;
export const ALERT_MODES = ['SMS', 'Email'] as const;
export const INCOME_SOURCES = ['Employment', 'Business', 'Rent', 'Interest/Dividend', 'Other'] as const;
export const CIVIL_STATUSES = ['Single', 'Married'] as const;
export const MAX_CHILDREN = 8;

/** Sri Lanka: 9 provinces, 25 administrative districts. */
export const PROVINCES: Record<string, readonly string[]> = {
  Western: ['Colombo', 'Gampaha', 'Kalutara'],
  Central: ['Kandy', 'Matale', 'Nuwara Eliya'],
  Southern: ['Galle', 'Matara', 'Hambantota'],
  Northern: ['Jaffna', 'Kilinochchi', 'Mannar', 'Vavuniya', 'Mullaitivu'],
  Eastern: ['Batticaloa', 'Ampara', 'Trincomalee'],
  'North Western': ['Kurunegala', 'Puttalam'],
  'North Central': ['Anuradhapura', 'Polonnaruwa'],
  Uva: ['Badulla', 'Monaragala'],
  Sabaragamuwa: ['Ratnapura', 'Kegalle'],
};

export type NicInfo = { format: 'old' | 'new'; dob: string | null; gender: 'Male' | 'Female' };

// NIC day-of-year counts every February as 29 days, whatever the year.
const NIC_MONTH_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** Normalise user input: strip spaces, upper-case the trailing V/X. */
export function cleanNic(raw: string): string {
  return String(raw ?? '').replace(/\s+/g, '').toUpperCase();
}

/**
 * Decode a Sri Lankan NIC. Old format: YYDDDSSSC + V/X (10 chars). New format: YYYYDDDSSSSC (12 digits).
 * DDD is the day of the year, plus 500 for women. Returns null when the number cannot be a valid NIC.
 * `dob` is null when the day is 29 Feb in a non-leap year, so the caller asks the user instead of guessing.
 */
export function parseNic(raw: string): NicInfo | null {
  const s = cleanNic(raw);
  let year: number; let days: number; let format: NicInfo['format'];
  let m = /^(\d{2})(\d{3})\d{4}[VX]$/.exec(s);
  if (m) { year = 1900 + Number(m[1]); days = Number(m[2]); format = 'old'; }
  else {
    m = /^((?:19|20)\d{2})(\d{3})\d{5}$/.exec(s);
    if (!m) return null;
    year = Number(m[1]); days = Number(m[2]); format = 'new';
  }
  const gender = days > 500 ? 'Female' : 'Male';
  if (days > 500) days -= 500;
  if (days < 1 || days > 366) return null;
  let month = 0;
  while (days > NIC_MONTH_DAYS[month]) { days -= NIC_MONTH_DAYS[month]; month++; }
  const dob = month === 1 && days === 29 && !isLeap(year)
    ? null
    : `${year}-${String(month + 1).padStart(2, '0')}-${String(days).padStart(2, '0')}`;
  return { format, dob, gender };
}

/** "mohamed rizwan ahamed" -> "M. R. AHAMED" (Sri Lankan convention: initials, then surname). */
export function toInitials(fullName: string): string {
  const parts = String(fullName ?? '').trim().toUpperCase().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts.join('');
  const surname = parts.pop()!;
  return `${parts.map((p) => `${p[0]}.`).join(' ')} ${surname}`;
}

/** Reference shown to the applicant and quoted in the message, e.g. TIN-261123-K4P9. */
export function makeReference(now = new Date(), rand = Math.random): string {
  const d = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let tail = '';
  for (let i = 0; i < 4; i++) tail += alphabet[Math.floor(rand() * alphabet.length)];
  return `TIN-${d}-${tail}`;
}

export type ItrChild = { name?: string; nic?: string; dob?: string; gender?: string };
export type ItrData = {
  nic: string; nameWithInitials?: string; salutation: string; fullName: string; dob: string; countryOfBirth?: string;
  gender: string; language: string; alertMode: string; incomeSources: string[]; occupation?: string;
  premisesNo?: string; address: string; postalCode?: string; province: string; district: string; dsDivision: string; gnDivision: string;
  mobile: string; whatsapp?: string; home?: string; email: string;
  bankName?: string; accountNumber?: string;
  civilStatus: string; spouseName?: string; spouseNic?: string; spouseTin?: string; children?: ItrChild[];
  businessName?: string; businessRegNo?: string; businessActivity?: string; businessStartDate?: string;
  businessPremisesNo?: string; businessAddress?: string;
  authName: string; authDesignation: string; authDate: string; signature: string;
};

/** 1990-04-05 -> 05/04/1990 (the format Sri Lankan forms use). */
export function formatDate(iso?: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  return m ? `${m[3]}/${m[2]}/${m[1]}` : (iso ?? '');
}

export const hasBusiness = (d: Pick<ItrData, 'incomeSources'>) => d.incomeSources?.includes('Business') ?? false;

/**
 * The WhatsApp message: one block per form part, values in block letters, empty fields left out.
 * Bold section headers use WhatsApp's *asterisk* markup.
 */
export function buildItrMessage(d: ItrData, reference: string, brand: string): string {
  const up = (v?: string | null) => String(v ?? '').trim().toUpperCase();
  const out: string[] = [];
  const section = (title: string, rows: [string, string | undefined | null][]) => {
    const kept = rows.filter(([, v]) => v && String(v).trim());
    if (!kept.length) return;
    out.push('', `*${title}*`);
    for (const [k, v] of kept) out.push(`${k}: ${String(v).trim()}`);
  };

  out.push('*APPLICATION FOR TAXPAYER REGISTRATION*', '_Individual & Proprietorship_', `Ref: ${reference}`);
  section('A. APPLICANT', [
    ['NIC', up(d.nic)],
    ['Salutation', d.salutation],
    ['Full name', up(d.fullName)],
    ['Name with initials', up(d.nameWithInitials)],
    ['Date of birth', formatDate(d.dob)],
    ['Country of birth', up(d.countryOfBirth)],
    ['Gender', d.gender],
    ['Preferred language', d.language],
    ['Alert mode', d.alertMode],
    ['Source of income', d.incomeSources.join(', ')],
    ['Occupation', up(d.occupation)],
  ]);
  section('B. PERMANENT ADDRESS', [
    ['Premises no.', up(d.premisesNo)],
    ['Address', up(d.address)],
    ['Postal code', d.postalCode],
    ['Province', d.province],
    ['District', d.district],
    ['Divisional Secretariat', up(d.dsDivision)],
    ['GN Division', up(d.gnDivision)],
  ]);
  section('C. CONTACT', [
    ['Mobile', d.mobile],
    ['WhatsApp', d.whatsapp],
    ['Home', d.home],
    ['Email', d.email?.trim().toLowerCase()],
  ]);
  section('D. BANK', [['Bank', up(d.bankName)], ['Account no.', d.accountNumber]]);
  const married = d.civilStatus === 'Married';
  section('E. FAMILY', [
    ['Civil status', d.civilStatus],
    ['Spouse name', married ? up(d.spouseName) : null],
    ['Spouse NIC', married ? up(d.spouseNic) : null],
    ['Spouse TIN', married ? d.spouseTin : null],
  ]);
  const kids = (d.children ?? []).filter((c) => c.name?.trim());
  if (kids.length) {
    out.push('', '*F. CHILDREN*');
    kids.forEach((c, i) => {
      const bits = [up(c.name), c.nic && `NIC ${up(c.nic)}`, c.dob && `DOB ${formatDate(c.dob)}`, c.gender].filter(Boolean);
      out.push(`${i + 1}. ${bits.join(' | ')}`);
    });
  }
  if (hasBusiness(d)) {
    section('G. INDIVIDUAL BUSINESS', [
      ['Business name', up(d.businessName)],
      ['Registration no.', up(d.businessRegNo)],
      ['Principal activity', up(d.businessActivity)],
      ['Commenced', formatDate(d.businessStartDate)],
      ['Premises no.', up(d.businessPremisesNo)],
      ['Address', up(d.businessAddress)],
    ]);
  }
  section('H. AUTHORIZATION', [
    ['Declaration', 'I certify that the particulars furnished in this application are true and correct.'],
    ['Name', up(d.authName)],
    ['Designation', up(d.authDesignation)],
    ['Date', formatDate(d.authDate)],
    ['Signed (typed)', up(d.signature)],
  ]);
  out.push('', '---', `Sent from the ${brand} website`);
  return out.join('\n');
}
