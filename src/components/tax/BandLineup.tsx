// Tax calculator intro, in the spirit of Apple's pencil lineup: the page title, then one slim "pencil" per part of
// the tax — the tax-free relief, then each band. Pencils grow taller and deeper in colour as the rate rises,
// rise in on load, and lift on hover. Figures come from lib/income-tax-calc (the same numbers the calculator uses).
import { RELIEF_2025_26, SLABS_2025_26 } from '@/lib/income-tax-calc';

const COLORS = ['#A1A1A6', '#7CC4FF', '#2997FF', '#0071E3', '#5856D6', '#AF52DE'];
const HEIGHTS = [0.4, 0.52, 0.66, 0.77, 0.88, 1];
const m = (n: number) => (n % 1_000_000 === 0 ? `${n / 1_000_000}M` : `${(n / 1_000_000).toLocaleString('en-LK', { maximumFractionDigits: 1 })}M`);

export default function BandLineup({ titleId }: { titleId?: string }) {
  let from = 0;
  const items = [
    { rate: '0%', name: 'Tax-free', note: `First Rs. ${m(RELIEF_2025_26)} a year` },
    ...SLABS_2025_26.map((s, i) => {
      const note = s.band === null ? `Above Rs. ${m(from)} taxable` : i === 0 ? `First Rs. ${m(s.band)} taxable` : `Next Rs. ${(s.band / 1000).toLocaleString('en-LK')}k`;
      if (s.band) from += s.band;
      return { rate: `${Math.round(s.rate * 100)}%`, name: `Band ${i + 1}`, note };
    }),
  ];

  return (
    <div className="bl">
      <style>{CSS}</style>
      <div className="bl-head">
        <h1 id={titleId} className="bl-title">Tax Calculator</h1>
        <p className="bl-sub">Six steps from tax-free to top rate. One clear answer.</p>
      </div>
      <ol className="bl-row" aria-label="Income tax bands, year of assessment 2025/26">
        {items.map((it, i) => (
          <li key={it.rate + i} className="bl-item" style={{ '--c': COLORS[i], '--k': HEIGHTS[i], '--i': i } as React.CSSProperties}>
            <span className="bl-stand" aria-hidden="true">
              <span className="bl-pen"><span className="bl-tip" /><span className="bl-body" /></span>
              <span className="bl-shadow" />
            </span>
            <span className="bl-rate">{it.rate}</span>
            <span className="bl-name">{it.name}</span>
            <span className="bl-note">{it.note}</span>
          </li>
        ))}
      </ol>
      <p className="bl-links">
        <a className="pm-more" href="#calculator">Which band are you in? Work it out</a>
      </p>
    </div>
  );
}

const CSS = `
.bl { --H: clamp(190px, 32svh, 330px); text-align: center; }
.bl-head { max-width: 760px; margin: 0 auto; }
.bl-title { margin: 0; font-size: clamp(48px, 7.2vw, 112px); line-height: 1; font-weight: 600; letter-spacing: -0.045em; color: #1D1D1F;
  animation: bl-fade 1s cubic-bezier(.22,1,.36,1) both; }
.bl-sub { margin: 16px 0 0; font-size: clamp(21px, 2.2vw, 32px); line-height: 1.2; font-weight: 600; letter-spacing: -0.02em;
  background: linear-gradient(90deg, #7CC4FF, #0071E3 40%, #5856D6 70%, #AF52DE); -webkit-background-clip: text; background-clip: text; color: transparent;
  animation: bl-fade 1s cubic-bezier(.22,1,.36,1) .12s both; }
@keyframes bl-fade { from { opacity: 0; transform: translateY(14px); } }

.bl-row { list-style: none; margin: clamp(40px, 6svh, 72px) auto 0; padding: 0; max-width: 1100px;
  display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: clamp(8px, 2vw, 32px); align-items: start; }
.bl-item { display: flex; flex-direction: column; align-items: center; min-width: 0; }
.bl-stand { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: var(--H); width: 100%;
  animation: bl-rise 1.1s cubic-bezier(.22,1,.36,1) both; animation-delay: calc(.25s + var(--i) * .09s); }
.bl-pen { position: relative; display: flex; flex-direction: column; align-items: center; width: clamp(16px, 1.6vw, 22px); height: calc(var(--H) * var(--k));
  transition: transform .55s cubic-bezier(.22,1,.36,1); }
/* sharpened tip: wood cone with a coloured point */
.bl-tip { flex: none; width: 100%; height: clamp(26px, 2.6vw, 36px); clip-path: polygon(50% 0, 100% 100%, 0 100%);
  background: linear-gradient(180deg, var(--c) 0 28%, #E9D8C2 28% 100%); }
/* body: glossy white cylinder with a coloured band near the top */
.bl-body { flex: 1; width: 100%; border-radius: 0 0 999px 999px;
  background:
    linear-gradient(180deg, transparent 0 10px, var(--c) 10px 14px, transparent 14px),
    linear-gradient(90deg, #D9D9DE 0%, #FFFFFF 38%, #F2F2F5 60%, #C9C9CF 100%);
  box-shadow: inset 0 -6px 10px rgba(0,0,0,.05); }
.bl-shadow { position: absolute; bottom: -10px; left: 50%; width: 64px; height: 14px; margin-left: -32px; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(0,0,0,.18), rgba(0,0,0,0)); transition: transform .55s cubic-bezier(.22,1,.36,1), opacity .55s; }
@keyframes bl-rise { from { opacity: 0; transform: translateY(48px); } }

.bl-rate { margin-top: 26px; font-size: clamp(22px, 2.2vw, 32px); font-weight: 600; letter-spacing: -0.03em; color: var(--c); font-variant-numeric: tabular-nums; }
.bl-item:first-child .bl-rate { color: #6E6E73; }
.bl-name { margin-top: 2px; font-size: 15px; font-weight: 600; color: #1D1D1F; }
.bl-note { margin-top: 4px; font-size: 13px; line-height: 1.35; color: #6E6E73; max-width: 14ch; }
.bl-links { margin: clamp(28px, 4svh, 44px) 0 0; font-size: 17px; }

@media (hover: hover) and (pointer: fine) {
  .bl-item:hover .bl-pen { transform: translateY(-14px); }
  .bl-item:hover .bl-shadow { transform: scale(.75); opacity: .6; }
}
@media (max-width: 734px) {
  .bl { --H: 200px; }
  .bl-row { display: flex; gap: 6px; overflow-x: auto; scroll-snap-type: x mandatory; padding: 0 4px 8px; margin-inline: -16px; padding-inline: 16px; scrollbar-width: none; }
  .bl-row::-webkit-scrollbar { display: none; }
  .bl-item { flex: 0 0 31%; scroll-snap-align: start; }
}
@media (prefers-reduced-motion: reduce) { .bl-title, .bl-sub, .bl-stand { animation: none; } .bl-pen, .bl-shadow { transition: none; } }
`;
