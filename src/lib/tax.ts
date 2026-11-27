// Pure calculation functions. Rates are injected from versioned JSON (src/content/rates/*.json), never hard-coded here.
export type Slab = { band: number | null; rate: number };
export type Line = { rate: number; amount: number; tax: number; export?: boolean };
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Progressive tax on taxable amounts. `exportIncome` (foreign-currency service export / remittance) is taxed
 *  through the remaining bands after ordinary income, at no more than `cap`.
 *  TODO(verify): Matrix to confirm the band-ordering treatment for mixed income against IRD guidance. */
export function progressive(taxableOrdinary: number, slabs: Slab[], taxableExport = 0, cap = 1) {
  const lines: Line[] = [];
  let ord = Math.max(0, taxableOrdinary), exp = Math.max(0, taxableExport), tax = 0;
  for (const s of slabs) {
    let room = s.band === null ? Infinity : s.band;
    const a = Math.min(ord, room); if (a > 0) { lines.push({ rate: s.rate, amount: a, tax: a * s.rate }); tax += a * s.rate; ord -= a; room -= a; }
    const e = Math.min(exp, room); if (e > 0) { const rate = Math.min(s.rate, cap); lines.push({ rate, amount: e, tax: e * rate, export: true }); tax += e * rate; exp -= e; }
    if (ord <= 0 && exp <= 0) break;
  }
  return { tax: r2(tax), lines: lines.map((l) => ({ ...l, tax: r2(l.tax) })) };
}

/** Annual individual income tax. Relief is applied to ordinary income first, then export income. */
export function incomeTax(annualIncome: number, relief: number, slabs: Slab[], opts: { exportIncome?: number; cap?: number } = {}) {
  const exportIncome = Math.min(Math.max(0, opts.exportIncome ?? 0), Math.max(0, annualIncome));
  const ordinary = Math.max(0, annualIncome - exportIncome);
  const reliefOrd = Math.min(relief, ordinary);
  const taxOrd = ordinary - reliefOrd;
  const taxExp = Math.max(0, exportIncome - (relief - reliefOrd));
  const p = progressive(taxOrd, slabs, taxExp, opts.cap ?? 1);
  return { taxable: taxOrd + taxExp, tax: p.tax, breakdown: p.lines };
}

/** Monthly slabs = annual slabs ÷ 12 (PRD v1.1 FR-6). */
export const monthlySlabs = (slabs: Slab[]): Slab[] => slabs.map((s) => ({ rate: s.rate, band: s.band === null ? null : s.band / 12 }));

/** APIT on monthly primary employment income: monthly relief, then monthly bands. */
export function apitMonthly(monthlyGross: number, relief: number, slabs: Slab[]) {
  const taxable = Math.max(0, monthlyGross - relief);
  const p = progressive(taxable, monthlySlabs(slabs));
  return { taxable, tax: p.tax, breakdown: p.lines };
}

export function vat(amount: number, rate: number, mode: 'add' | 'extract') {
  if (mode === 'add') { const v = amount * rate; return { net: amount, vat: v, gross: amount + v }; }
  const net = amount / (1 + rate); return { net, vat: amount - net, gross: amount };
}

/** Registration warning: true when turnover meets either threshold. */
export function vatRegistrationDue(turnover: number, period: 'annual' | 'quarterly', t: { annual: number; quarterly: number }) {
  return turnover >= (period === 'annual' ? t.annual : t.quarterly);
}

/** Rates are stale once their review date has passed or they were never signed off. */
export function ratesStale(meta: { reviewBy?: string | null; verifiedOn?: string | null }, today = new Date()) {
  if (!meta.verifiedOn) return true;
  return !!meta.reviewBy && today.toISOString().slice(0, 10) > meta.reviewBy;
}
