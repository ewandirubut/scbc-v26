import { z } from 'zod';
import { normalisePhone } from '@/lib/lead';
import {
  SALUTATIONS, GENDERS, LANGUAGES, ALERT_MODES, INCOME_SOURCES, CIVIL_STATUSES, MAX_CHILDREN, PROVINCES, parseNic, cleanNic,
} from '@/lib/itr-application';

const pick = <T extends readonly [string, ...string[]]>(values: T, message: string) =>
  z.enum(values, { errorMap: () => ({ message }) });
const text = (max: number) => z.string().trim().max(max, `Use ${max} characters or fewer.`).optional().or(z.literal(''));
const need = (msg: string, max = 120) => z.string().trim().min(1, msg).max(max, `Use ${max} characters or fewer.`);
const isoDate = (msg: string) => z.string().regex(/^\d{4}-\d{2}-\d{2}$/, msg);
const slPhone = z.string().transform(normalisePhone).pipe(z.string().regex(/^\+94\d{9}$/, 'Enter a Sri Lankan number, e.g. 077 123 4567.'));
const optPhone = z.string().transform((v) => (v.trim() ? normalisePhone(v) : ''))
  .pipe(z.string().regex(/^(\+94\d{9})?$/, 'Enter a Sri Lankan number, or leave it blank.'));
const nic = z.string().transform(cleanNic).refine((v) => parseNic(v) !== null, 'Enter a valid NIC: 9 digits + V/X, or 12 digits.');
const optNic = z.string().transform(cleanNic)
  .refine((v) => v === '' || parseNic(v) !== null, 'Enter a valid NIC, or leave it blank.');
const today = () => new Date().toISOString().slice(0, 10);

const child = z.object({
  name: text(100),
  nic: optNic,
  dob: z.string().optional(),
  gender: z.string().optional(),
});

export const itrSchema = z.object({
  // A. Applicant
  nic,
  nameWithInitials: text(80),
  salutation: pick(SALUTATIONS, 'Choose a salutation.'),
  fullName: need('Enter your full name as on your NIC.', 150).refine((v) => v.split(/\s+/).length >= 2, 'Enter your full name, not only one word.'),
  dob: isoDate('Enter your date of birth.').refine((v) => v < today(), 'Date of birth must be in the past.'),
  countryOfBirth: text(60),
  gender: pick(GENDERS, 'Choose a gender.'),
  language: pick(LANGUAGES, 'Choose a preferred language.'),
  alertMode: pick(ALERT_MODES, 'Choose how the IRD should alert you.'),
  incomeSources: z.array(z.enum(INCOME_SOURCES)).min(1, 'Tick at least one source of income.'),
  occupation: text(80),
  // B. Permanent address
  premisesNo: text(30),
  address: need('Enter your permanent address.', 200),
  postalCode: z.string().trim().regex(/^(\d{5})?$/, 'Postal codes are 5 digits.').optional(),
  province: need('Choose a province.'),
  district: need('Choose a district.'),
  dsDivision: need('Enter your Divisional Secretariat.', 80),
  gnDivision: need('Enter your Grama Niladhari Division.', 80),
  // C. Contact
  mobile: slPhone,
  whatsapp: optPhone,
  home: optPhone,
  email: z.string().trim().email('Enter a valid email address.'),
  // D. Bank
  bankName: text(80),
  accountNumber: z.string().trim().regex(/^[\d\s-]{0,24}$/, 'Use digits only.').optional(),
  // E. Family
  civilStatus: pick(CIVIL_STATUSES, 'Choose single or married.'),
  spouseName: text(150),
  spouseNic: optNic,
  spouseTin: z.string().trim().regex(/^(\d{9})?$/, 'A TIN is 9 digits.').optional(),
  // F. Children
  children: z.array(child).max(MAX_CHILDREN),
  // G. Individual business (required only with business income)
  businessName: text(120),
  businessRegNo: text(40),
  businessActivity: text(120),
  businessStartDate: z.string().optional(),
  businessSameAddress: z.boolean().optional(),
  businessPremisesNo: text(30),
  businessAddress: text(200),
  // H. Authorization
  authName: need('Enter the name of the person signing.', 150),
  authDesignation: need('Enter a designation, e.g. Applicant or Proprietor.', 60),
  authDate: isoDate('Enter the date.'),
  signature: need('Type your full name to sign.', 150),
  declaration: z.literal(true, { errorMap: () => ({ message: 'Tick the declaration to continue.' }) }),
  consent: z.literal(true, { errorMap: () => ({ message: 'Agree so we can process your application.' }) }),
  website: z.string().max(0).optional(),
}).superRefine((d, ctx) => {
  const err = (path: string, message: string) => ctx.addIssue({ code: z.ZodIssueCode.custom, path: path.split('.'), message });
  const decoded = parseNic(d.nic);
  if (decoded?.dob && d.dob && decoded.dob !== d.dob) err('dob', 'This does not match the date of birth in your NIC.');
  if (decoded && d.gender && decoded.gender !== d.gender) err('gender', 'This does not match the gender in your NIC.');
  if (d.province && d.district && !PROVINCES[d.province]?.includes(d.district)) err('district', 'Choose a district in this province.');
  if (d.incomeSources.includes('Other') && !d.occupation) err('occupation', 'Describe your other source of income.');
  if (d.civilStatus === 'Married') {
    if (!d.spouseName) err('spouseName', "Enter your spouse's full name.");
    if (!d.spouseNic) err('spouseNic', "Enter your spouse's NIC.");
  }
  d.children.forEach((c, i) => {
    if (!c.name) return;
    if (!c.dob) err(`children.${i}.dob`, 'Enter a date of birth.');
    if (!c.gender) err(`children.${i}.gender`, 'Choose.');
  });
  if (d.incomeSources.includes('Business')) {
    if (!d.businessName) err('businessName', 'Enter the business name.');
    if (!d.businessRegNo) err('businessRegNo', 'Enter the business registration number.');
    if (!d.businessActivity) err('businessActivity', 'Enter the principal activity.');
    if (!d.businessStartDate) err('businessStartDate', 'Enter the date of commencement.');
    if (!d.businessSameAddress && !d.businessAddress) err('businessAddress', 'Enter the business address.');
  }
  if (d.signature && d.authName && d.signature.replace(/\s+/g, ' ').toUpperCase() !== d.authName.replace(/\s+/g, ' ').toUpperCase()) {
    err('signature', 'Your typed signature must match the name above.');
  }
});

export type ItrInput = z.input<typeof itrSchema>;
export type ItrOutput = z.output<typeof itrSchema>;
