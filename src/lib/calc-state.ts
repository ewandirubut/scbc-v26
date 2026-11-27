// URL query-param state for the calculators (PRD v1.1 FR-6). Pure; unit-tested.
export type Tool = 'income' | 'apit' | 'vat';
export type CalcState = { tool: Tool; income: string; period: 'annual' | 'monthly'; exportIncome: string; amount: string; mode: 'add' | 'extract'; turnover: string; turnoverPeriod: 'annual' | 'quarterly' };
export const defaults = (tool: Tool): CalcState => ({ tool, income: '', period: tool === 'apit' ? 'monthly' : 'annual', exportIncome: '', amount: '', mode: 'add', turnover: '', turnoverPeriod: 'annual' });
const num = (v: string | null) => (v && /^\d+(\.\d+)?$/.test(v.replace(/,/g, '')) ? v.replace(/,/g, '') : '');

export function fromQuery(search: string, fallback: Tool): CalcState {
  const q = new URLSearchParams(search);
  const t = q.get('tool'); const tool: Tool = t === 'income' || t === 'apit' || t === 'vat' ? t : fallback;
  const s = defaults(tool);
  s.income = num(q.get('income')); s.exportIncome = num(q.get('export')); s.amount = num(q.get('amount')); s.turnover = num(q.get('turnover'));
  if (q.get('period') === 'monthly' || q.get('period') === 'annual') s.period = q.get('period') as CalcState['period'];
  if (tool === 'apit') s.period = 'monthly';
  if (q.get('mode') === 'extract' || q.get('mode') === 'remove') s.mode = 'extract';
  if (q.get('tperiod') === 'quarterly') s.turnoverPeriod = 'quarterly';
  return s;
}

/** Only the parameters relevant to the active tool, so links stay short: /tools/apit?income=250000&period=monthly */
export function toQuery(s: CalcState, includeTool: boolean): string {
  const q = new URLSearchParams();
  if (includeTool) q.set('tool', s.tool);
  if (s.tool === 'vat') { if (s.amount) q.set('amount', s.amount); q.set('mode', s.mode); if (s.turnover) { q.set('turnover', s.turnover); q.set('tperiod', s.turnoverPeriod); } }
  else { if (s.income) q.set('income', s.income); q.set('period', s.period); if (s.tool === 'income' && s.exportIncome) q.set('export', s.exportIncome); }
  return q.toString();
}
