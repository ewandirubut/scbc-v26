// Sri Lanka individual income tax, Year of Assessment 2025/26 (pure; unit-tested in income-tax-calc.test.ts).
// Relief Rs. 1,800,000 a year; bands 6% / 18% / 24% / 30% on the first 1M and next 3 × 500k, 36% on the remainder.
export type Period = 'monthly' | 'annual';
export type SlabRow = { label: string; from: number; to: number | null; rate: number; amount: number; tax: number };
export type TaxResult = { annualGross: number; relief: number; taxable: number; annualTax: number; monthlyTax: number; effectiveRate: number; slabs: SlabRow[] };

export const RELIEF_2025_26 = 1_800_000;
export const SLABS_2025_26: { band: number | null; rate: number }[] = [
  { band: 1_000_000, rate: 0.06 }, { band: 500_000, rate: 0.18 }, { band: 500_000, rate: 0.24 }, { band: 500_000, rate: 0.30 }, { band: null, rate: 0.36 },
];

/** Parse user input like "300,000", " 1 200 000.50", "Rs. 5,000". Empty / non-numeric / negative → 0. */
export function parseAmount(input: string | number | null | undefined): number {
  if (typeof input === 'number') return Number.isFinite(input) && input > 0 ? input : 0;
  if (!input) return 0;
  const clean = String(input).replace(/rs\.?|lkr|[,\s]/gi, '');
  if (!/^\d*\.?\d+$/.test(clean)) return 0;
  const n = Number(clean); return Number.isFinite(n) && n > 0 ? n : 0;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function calculateIncomeTax(income: number, period: Period = 'annual', relief = RELIEF_2025_26, slabs = SLABS_2025_26): TaxResult {
  const amt = Number.isFinite(income) && income > 0 ? income : 0;
  const annualGross = period === 'monthly' ? amt * 12 : amt;
  const taxable = Math.max(0, annualGross - relief);
  let left = taxable, from = 0, annualTax = 0;
  const rows: SlabRow[] = slabs.map((s, i) => {
    const size = s.band ?? Infinity;
    const a = Math.min(left, size); left -= a;
    const tax = r2(a * s.rate); annualTax += tax;
    const to = s.band === null ? null : from + s.band;
    const label = s.band === null ? 'Balance' : `${i ? 'Next' : 'First'} Rs. ${s.band.toLocaleString('en-LK')}`;
    const row = { label, from, to, rate: s.rate, amount: r2(a), tax };
    from = to ?? from; return row;
  });
  annualTax = r2(annualTax);
  return { annualGross: r2(annualGross), relief, taxable: r2(taxable), annualTax, monthlyTax: r2(annualTax / 12),
    effectiveRate: annualGross > 0 ? annualTax / annualGross : 0, slabs: rows };
}

export const formatLKR = (n: number, decimals = 0) => 'Rs. ' + n.toLocaleString('en-LK', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
