'use client';
// AY 2025/26 individual income tax calculator (/tax-calculator). Logic lives in the pure, unit-tested lib/income-tax-calc.
// Minimal layout: one big amount field on the left, the live answer in a soft panel on the right,
// then the five bands as quiet rows with a thin fill bar each. Scoped styles (tx-*).
import { useId, useMemo, useState } from 'react';
import { calculateIncomeTax, parseAmount, formatLKR, type Period } from '@/lib/income-tax-calc';

const pct = (r: number, d = 1) => `${(r * 100).toFixed(d)}%`;
const PRESETS = { monthly: [150_000, 250_000, 400_000, 750_000], annual: [1_800_000, 3_000_000, 4_800_000, 9_000_000] };

/** Keep digits and one dot, add thousands separators as the user types. */
function groupDigits(v: string) {
  const clean = v.replace(/[^\d.]/g, ''); const [i, ...rest] = clean.split('.');
  const int = i.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return rest.length ? `${int}.${rest.join('').slice(0, 2)}` : int;
}
const short = (v: number) => (v >= 1e6 ? `${(v / 1e6).toLocaleString('en-LK')}M` : `${v / 1000}k`);

export default function IncomeTaxCalculator() {
  const [raw, setRaw] = useState('');
  const [period, setPeriod] = useState<Period>('monthly');
  const id = useId();
  const amount = parseAmount(raw);
  const invalid = raw.trim() !== '' && amount === 0 && !/^[0,.\s]+$/.test(raw);
  const r = useMemo(() => calculateIncomeTax(amount, period), [amount, period]);
  const switchPeriod = (p: Period) => {
    if (p === period) return;
    // keep the same real income when switching: convert the figure in the box
    if (amount > 0) setRaw(groupDigits(String(Math.round((p === 'annual' ? amount * 12 : amount / 12) * 100) / 100)));
    setPeriod(p);
  };
  const takeHome = r.annualGross - r.annualTax;
  const relief = Math.min(r.relief, r.annualGross);
  const kept = Math.max(0, r.annualGross - relief - r.annualTax);
  const split = [
    { key: 'relief', label: 'Tax-free', value: relief },
    { key: 'kept', label: 'Taxed, kept', value: kept },
    { key: 'tax', label: 'Tax', value: r.annualTax },
  ];

  return (
    <div className="tx">
      <style>{CSS}</style>
      <div className="tx-top">
        {/* Card 1: your income */}
        <div className="tx-card tx-in">
          <p className="tx-step">1 · Your income</p>
          <div className="tx-seg" role="radiogroup" aria-label="Income period">
            {(['monthly', 'annual'] as Period[]).map((p) => (
              <button key={p} type="button" role="radio" aria-checked={period === p} className="tx-seg-btn" onClick={() => switchPeriod(p)}>{p === 'monthly' ? 'Per month' : 'Per year'}</button>
            ))}
            <span className="tx-seg-thumb" aria-hidden="true" style={{ transform: `translateX(${period === 'annual' ? 100 : 0}%)` }} />
          </div>

          <label htmlFor={`${id}-inc`} className="tx-label">Gross income {period === 'monthly' ? 'per month' : 'per year'}</label>
          <div className={`tx-field ${invalid ? 'bad' : ''}`}>
            <span className="tx-cur" aria-hidden="true">Rs.</span>
            <input id={`${id}-inc`} className="tx-input" inputMode="decimal" autoComplete="off" placeholder="0" value={raw} aria-invalid={invalid} aria-describedby={`${id}-hint`}
              onChange={(e) => setRaw(groupDigits(e.target.value))} />
            {raw && <button type="button" className="tx-clear" aria-label="Clear income" onClick={() => setRaw('')}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>}
          </div>
          <p id={`${id}-hint`} className={`tx-hint ${invalid ? 'bad' : ''}`}>
            {invalid ? 'Enter a number, for example 250,000.' : period === 'monthly' ? 'We multiply by 12 to get your annual income.' : 'Total for 1 April 2025 to 31 March 2026.'}
          </p>
          <div className="tx-chips" aria-label="Quick amounts">
            {PRESETS[period].map((v) => (
              <button key={v} type="button" className={`tx-chip ${amount === v ? 'on' : ''}`} onClick={() => setRaw(groupDigits(String(v)))}>{short(v)}</button>
            ))}
          </div>

          <div className="tx-in-foot">
            <dl className="tx-facts">
              <div><dt>Annual income</dt><dd>{formatLKR(r.annualGross)}</dd></div>
              <div><dt>Tax-free relief</dt><dd>− {formatLKR(r.relief)}</dd></div>
              <div className="sum"><dt>Taxable income</dt><dd>{formatLKR(r.taxable)}</dd></div>
            </dl>
            <div className="tx-split">
              <div className="tx-bar" role="img" aria-label={`Tax-free ${formatLKR(relief)}, taxed and kept ${formatLKR(kept)}, tax ${formatLKR(r.annualTax)}`}>
                {r.annualGross > 0 ? split.filter((s) => s.value > 0).map((s) => <span key={s.key} className={`tx-bar-${s.key}`} style={{ flexGrow: s.value }} />) : <span className="tx-bar-empty" />}
              </div>
              <ul className="tx-legend">
                {split.map((s) => (
                  <li key={s.key}><i className={`tx-bar-${s.key}`} />{s.label}<b>{r.annualGross > 0 ? pct(s.value / r.annualGross, 0) : '–'}</b></li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Card 2: your tax, band by band */}
        <div className="tx-card tx-out" aria-live="polite">
          <p className="tx-step">2 · Your tax</p>
          <p className="tx-out-label">Per month</p>
          <p className="tx-big" key={r.monthlyTax}>{formatLKR(r.monthlyTax)}</p>
          <dl className="tx-kpis">
            <div><dt>Per year</dt><dd>{formatLKR(r.annualTax)}</dd></div>
            <div><dt>Effective rate</dt><dd>{pct(r.effectiveRate, 2)}</dd></div>
            <div><dt>Take-home / month</dt><dd>{formatLKR(takeHome / 12)}</dd></div>
          </dl>

          <div className="tx-bands">
            <p className="tx-bands-title">Band by band</p>
            <ol className="tx-rows">
              {r.slabs.map((s, i) => {
                const size = s.to === null ? null : s.to - s.from;
                const fill = s.amount <= 0 ? 0 : size ? s.amount / size : 1;
                return (
                  <li key={`slab-${i}`} className={s.amount > 0 ? 'on' : ''}>
                    <span className="tx-rate">{pct(s.rate, 0)}</span>
                    <span className="tx-band">
                      <span className="tx-band-name">{s.label}</span>
                      <span className="tx-track"><span style={{ transform: `scaleX(${fill})` }} /></span>
                    </span>
                    <span className="tx-tax">{formatLKR(s.tax)}</span>
                  </li>
                );
              })}
            </ol>
            <div className="tx-total"><span>Total for the year</span><strong>{formatLKR(r.annualTax)}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}

const CSS = `
.tx { --tx-blue: #0071E3; --tx-text: #1D1D1F; --tx-muted: #6E6E73; --tx-dim: #86868B; --tx-line: #D2D2D7; --tx-hair: #E8E8ED; --tx-panel: #F5F5F7; --tx-panel-hover: #F2F2F5; --tx-raise: #fff; --tx-inv: #fff; color: var(--tx-text); }
/* Dark: inside a black section (.s-black) */
.s-black .tx { --tx-blue: #2997FF; --tx-text: #F5F5F7; --tx-muted: #A1A1A6; --tx-dim: #6E6E73; --tx-line: #424245; --tx-hair: #2C2C2E; --tx-panel: #1C1C1E; --tx-panel-hover: #222224; --tx-raise: #3A3A3C; --tx-inv: #000; }
.tx-top { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; align-items: stretch; }
/* Two tall cards side by side */
.tx-card { display: flex; flex-direction: column; padding: clamp(24px, 2.8vw, 40px); border-radius: 28px; background: var(--tx-panel);
  box-shadow: 0 1px 2px rgba(0,0,0,.03); transition: transform .55s var(--ease), box-shadow .55s var(--ease), background .4s var(--ease); }
.tx-step { margin: 0 0 16px; font-size: 13px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--tx-muted); }
.tx-in-foot { margin-top: auto; }
.tx-bands-title { margin: 0; font-size: 15px; font-weight: 600; color: var(--tx-text); }

/* Input side */

.tx-seg { position: relative; display: inline-grid; grid-template-columns: 1fr 1fr; padding: 3px; border-radius: 980px; background: var(--tx-hair); }
.tx-seg-btn { position: relative; z-index: 1; min-width: 120px; padding: 9px 18px; border: 0; background: none; font: inherit; font-size: 15px; font-weight: 500; color: var(--tx-muted); cursor: pointer; transition: color .3s var(--ease); }
.tx-seg-btn[aria-checked="true"] { color: var(--tx-text); }
.tx-seg-btn:focus-visible { outline: 3px solid var(--tx-blue); outline-offset: 2px; border-radius: 980px; }
.tx-seg-thumb { position: absolute; top: 3px; bottom: 3px; left: 3px; width: calc(50% - 3px); border-radius: 980px; background: var(--tx-raise); box-shadow: 0 1px 3px rgba(0,0,0,.08), 0 4px 12px rgba(0,0,0,.05); transition: transform .4s var(--ease); }
.tx-label { display: block; margin-top: 24px; font-size: 17px; font-weight: 500; color: var(--tx-muted); }
.tx-field { display: flex; align-items: baseline; gap: 12px; margin-top: 8px; padding-bottom: 10px; border-bottom: 2px solid var(--tx-line); transition: border-color .3s var(--ease); }
.tx-field:focus-within { border-color: var(--tx-blue); }
.tx-field.bad { border-color: #E30000; }
.tx-cur { font-size: clamp(24px, 2.4vw, 34px); font-weight: 500; color: var(--tx-dim); }
.tx-input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; padding: 0; font: inherit; font-size: clamp(44px, 5.4vw, 80px); font-weight: 600; letter-spacing: -0.035em; line-height: 1.05; color: var(--tx-text); font-variant-numeric: tabular-nums; }
.tx-input::placeholder { color: var(--tx-line); }
.tx-clear { flex: none; align-self: center; width: 30px; height: 30px; border-radius: 50%; border: 0; display: grid; place-items: center; background: var(--tx-hair); color: var(--tx-muted); cursor: pointer; }
.tx-clear:hover { background: var(--tx-line); }
.tx-hint { margin: 10px 0 0; font-size: 15px; color: var(--tx-muted); }
.tx-hint.bad { color: #E30000; }
.tx-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 20px; }
.tx-chip { padding: 8px 16px; border-radius: 980px; border: 1px solid var(--tx-line); background: var(--tx-raise); font: inherit; font-size: 15px; color: var(--tx-text); cursor: pointer; transition: border-color .25s, background .25s, color .25s; }
.tx-chip:hover { border-color: var(--tx-text); }
.s-black .tx-card:hover { box-shadow: 0 0 0 1px rgba(255,255,255,.08), 0 34px 64px -30px rgba(0,0,0,.9); }
.tx-chip.on { background: var(--tx-text); border-color: var(--tx-text); color: var(--tx-inv); }
.tx-facts { margin: 32px 0 0; }
.tx-facts div { display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-top: 1px solid var(--tx-hair); font-size: 16px; }
.tx-facts dt { color: var(--tx-muted); } .tx-facts dd { margin: 0; font-variant-numeric: tabular-nums; }
.tx-facts .sum { font-weight: 600; } .tx-facts .sum dt { color: var(--tx-text); }

/* Result side */
.tx-out-label { margin: 0; font-size: 17px; font-weight: 500; color: var(--tx-muted); }
.tx-big { margin: 6px 0 0; font-size: clamp(44px, min(5.2vw, 8svh), 80px); line-height: 1.02; font-weight: 600; letter-spacing: -0.04em; color: var(--tx-text); font-variant-numeric: tabular-nums; animation: tx-in .45s var(--ease); }
@keyframes tx-in { from { opacity: .35; transform: translateY(4px); } }
.tx-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 20px 0 0; border-top: 1px solid var(--tx-line); }
.tx-kpis div { padding: 16px 12px 0 0; }
.tx-kpis div + div { padding-left: 16px; border-left: 1px solid var(--tx-line); }
.tx-kpis dt { font-size: 13px; color: var(--tx-muted); }
.tx-kpis dd { margin: 4px 0 0; font-size: clamp(17px, 1.5vw, 21px); font-weight: 600; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }
.tx-split { padding-top: 24px; }
.tx-bar { display: flex; gap: 3px; height: 10px; border-radius: 6px; overflow: hidden; }
.tx-bar > span { display: block; min-width: 3px; transition: flex-grow .6s var(--ease); }
.tx-bar-relief { background: var(--tx-line); } .tx-bar-kept { background: var(--tx-dim); } .tx-bar-tax { background: var(--tx-blue); } .tx-bar-empty { flex: 1; background: var(--tx-hair); }
.tx-legend { list-style: none; display: flex; flex-wrap: wrap; gap: 8px 20px; margin: 14px 0 0; padding: 0; font-size: 14px; color: var(--tx-muted); }
.tx-legend li { display: flex; align-items: center; gap: 8px; }
.tx-legend i { width: 8px; height: 8px; border-radius: 50%; }
.tx-legend b { font-weight: 600; color: var(--tx-text); font-variant-numeric: tabular-nums; }

/* Bands */
.tx-bands { margin-top: auto; padding-top: 24px; }
.tx-rows { list-style: none; margin: 12px 0 0; padding: 0; }
.tx-rows li { display: grid; grid-template-columns: 56px minmax(0, 1fr) auto; align-items: center; gap: 16px; padding: 9px 10px; border-top: 1px solid var(--tx-hair); color: var(--tx-dim); transition: color .3s var(--ease); }
.tx-rows li.on { color: var(--tx-text); }
.tx-rate { font-size: clamp(19px, 1.6vw, 24px); font-weight: 600; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.tx-rows li.on .tx-rate { color: var(--tx-blue); }
.tx-band { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.tx-band-name { font-size: 14px; }
.tx-track { display: block; height: 4px; border-radius: 2px; background: var(--tx-hair); overflow: hidden; }
.tx-track span { display: block; height: 100%; background: var(--tx-blue); transform-origin: left; transition: transform .6s var(--ease); }
.tx-tax { text-align: right; font-size: 15px; font-variant-numeric: tabular-nums; }
.tx-tax { font-weight: 600; }
.tx-total { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding: 16px 10px 0; border-top: 2px solid var(--tx-text); }
.tx-total span { font-size: 17px; font-weight: 500; }
.tx-total strong { font-size: clamp(20px, 1.8vw, 26px); font-weight: 600; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }

/* Depth hover (fine pointers only): the answer panel lifts on a soft shadow; band rows and chips respond quietly. */
@media (hover: hover) and (pointer: fine) {
  .tx-card:hover { transform: translateY(-6px); background: var(--tx-panel-hover); box-shadow: 0 2px 4px rgba(0,0,0,.04), 0 34px 64px -30px rgba(0,30,80,.28); }
  .tx-rows li { transition: color .3s var(--ease), background .3s var(--ease), transform .4s var(--ease); border-radius: 12px; }
  .tx-rows li:hover { background: var(--tx-raise); transform: translateX(4px); }
  .tx-chip { transition: border-color .25s, background .25s, color .25s, transform .3s var(--ease), box-shadow .3s var(--ease); }
  .tx-chip:hover { transform: translateY(-2px); box-shadow: 0 8px 18px -10px rgba(0,0,0,.35); }
}
@media (max-width: 899px) {
  .tx-top { grid-template-columns: minmax(0, 1fr); }
  .tx-card { min-height: 0; }
  .tx-rows li { grid-template-columns: 56px minmax(0, 1fr) auto; gap: 14px; }
}
@media (max-width: 480px) {
  .tx-seg-btn { min-width: 0; }
  .tx-kpis { grid-template-columns: 1fr; }
  .tx-kpis div, .tx-kpis div + div { padding: 12px 0; border-left: 0; border-top: 1px solid var(--tx-line); display: flex; justify-content: space-between; }
  .tx-kpis div:first-child { border-top: 0; }
  .tx-kpis dd { margin: 0; }
}
.tx-big { margin-top: 2px; }
@media (prefers-reduced-motion: reduce) { .tx-card, .tx-rows li, .tx-chip { transition: none; transform: none !important; } .tx-big { animation: none; } .tx-seg-thumb, .tx-track span, .tx-bar > span { transition: none; } }
`;
