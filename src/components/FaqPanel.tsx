'use client';
// Modern minimal Q&A: question pills on the left, one large answer card on the right (tabs pattern).
// Phones: the answer opens as a card right under the tapped question. Nothing sticks or moves on scroll.
// Keyboard: arrow keys / Home / End move between questions.
import { useId, useRef, useState } from 'react';

type FaqItem = { q: string; a: string };

export default function FaqPanel({ items, footer }: { items: FaqItem[]; footer?: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const uid = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = items.length;
  const cur = items[active];

  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowDown: active + 1, ArrowRight: active + 1, ArrowUp: active - 1, ArrowLeft: active - 1, Home: 0, End: n - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const i = (map[e.key] + n) % n;
    setActive(i);
    tabs.current[i]?.focus();
  };

  return (
    <div className="fp">
      <style>{CSS}</style>
      <div className="fp-list" role="tablist" aria-orientation="vertical" aria-label="Questions" onKeyDown={onKey}>
        {items.map((f, i) => (
          <div key={f.q} className="fp-item">
            <button
              ref={(el) => { tabs.current[i] = el; }}
              type="button" role="tab" id={`${uid}-t${i}`} aria-controls={`${uid}-p`} aria-selected={i === active}
              tabIndex={i === active ? 0 : -1}
              className="fp-q" onClick={() => setActive(i)}
            >
              <span className="fp-q-text">{f.q}</span>
              <svg className="fp-q-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
            </button>
            {/* Phones: answer opens under the question */}
            {i === active && <div className="fp-inline"><p>{f.a}</p></div>}
          </div>
        ))}
        {footer && <div className="fp-foot fp-foot-m">{footer}</div>}
      </div>

      <div className="fp-card" role="tabpanel" id={`${uid}-p`} aria-labelledby={`${uid}-t${active}`}>
        <div key={active} className="fp-card-in">
          <p className="fp-count">{String(active + 1).padStart(2, '0')} <span>/ {String(n).padStart(2, '0')}</span></p>
          <h3 className="fp-title">{cur.q}</h3>
          <p className="fp-answer">{cur.a}</p>
        </div>
        {footer && <div className="fp-foot">{footer}</div>}
      </div>
    </div>
  );
}

const CSS = `
.fp { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 24px; align-items: stretch; }
.fp-list { display: flex; flex-direction: column; gap: 8px; }
.fp-q {
  display: flex; align-items: center; justify-content: space-between; gap: 16px; width: 100%;
  padding: 18px 22px; border: 0; border-radius: 16px; background: transparent; color: var(--text);
  font: inherit; font-size: 17px; font-weight: 500; line-height: 1.35; letter-spacing: -0.01em; text-align: left; cursor: pointer;
  transition: background .3s var(--ease), color .3s var(--ease);
}
.fp-q-arrow { flex: none; opacity: .35; transition: transform .35s var(--ease), opacity .3s var(--ease); }
@media (hover: hover) { .fp-q:hover { background: #F5F5F7; } .fp-q:hover .fp-q-arrow { opacity: .7; transform: translateX(2px); } }
.fp-q[aria-selected="true"] { background: #1D1D1F; color: #F5F5F7; }
.fp-q[aria-selected="true"] .fp-q-arrow { opacity: 1; transform: translateX(3px); }
.fp-q:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }

.fp-card { position: relative; display: flex; flex-direction: column; border-radius: 28px; background: #F5F5F7; padding: clamp(32px, 4vw, 56px); min-height: 100%; }
.fp-card-in { animation: fp-in .5s var(--ease) both; }
@keyframes fp-in { from { opacity: 0; transform: translateY(10px); } }
.fp-count { margin: 0; font-size: 15px; font-weight: 600; color: var(--action); font-variant-numeric: tabular-nums; }
.fp-count span { color: var(--muted); font-weight: 500; }
.fp-title { margin: 18px 0 0; font-size: clamp(26px, 2.6vw, 38px); line-height: 1.12; font-weight: 600; letter-spacing: -0.03em; text-wrap: balance; }
.fp-answer { margin: 18px 0 0; font-size: clamp(17px, 1.5vw, 21px); line-height: 1.5; color: #424245; max-width: 52ch; text-wrap: pretty; }
.fp-foot { margin-top: auto; padding-top: 32px; font-size: 17px; color: var(--muted); }
.fp-inline, .fp-foot-m { display: none; }

@media (max-width: 899px) {
  .fp { grid-template-columns: 1fr; }
  .fp-card { display: none; }
  .fp-foot-m { display: block; padding-top: 20px; text-align: center; }
  .fp-inline { display: block; margin: 6px 0 8px; padding: 20px 22px; border-radius: 16px; background: #F5F5F7; animation: fp-in .4s var(--ease) both; }
  .fp-inline p { margin: 0; font-size: 16px; line-height: 1.55; color: #424245; }
  .fp-q[aria-selected="true"] .fp-q-arrow { transform: rotate(90deg); }
}
@media (prefers-reduced-motion: reduce) { .fp-card-in, .fp-inline { animation: none; } .fp-q, .fp-q-arrow { transition: none; } }
`;
