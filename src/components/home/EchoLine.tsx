'use client';
// Promise line (v30): six copies sit above and below the line and converge into it as the line reaches the middle of the
// screen (--p, 0 to 1). The real line never moves; the copies are aria-hidden. Reduced motion: no copies.
import { useEffect, useRef, type CSSProperties } from 'react';

const ECHOES = [-3, -2, -1, 1, 2, 3];

export default function EchoLine({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight / 2 + r.height / 2)));
      el.style.setProperty('--p', (1 - Math.pow(1 - p, 3)).toFixed(4)); // ease out: settles gently
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(paint); };
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick);
    paint();
    return () => { removeEventListener('scroll', kick); removeEventListener('resize', kick); cancelAnimationFrame(raf); };
  }, []);

  return (
    <>
      <style>{CSS}</style>
      <h2 ref={ref} className="ec">
        {ECHOES.map((k) => (
          <span key={k} className="ec-echo" aria-hidden="true" style={{ '--k': k, '--a': Math.abs(k) } as CSSProperties}>{text}</span>
        ))}
        <span className="ec-main">{text}</span>
      </h2>
    </>
  );
}

const CSS = `
.ec { --p: 0; position: relative; display: grid; margin: 0 auto; max-width: 14ch; font-size: clamp(44px, 7vw, 104px); line-height: 1.02;
  font-weight: 700; letter-spacing: -.04em; text-align: center; }
.ec > span { grid-area: 1 / 1; }
.ec-main { background: linear-gradient(90deg, #0B1F4D 0%, #0050B5 45%, #2997FF 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.ec-echo { color: #0071E3; pointer-events: none; user-select: none; will-change: transform, opacity;
  transform: translateY(calc(var(--k) * .42em * (1 - var(--p)))) scale(calc(1 - var(--a) * .07 * (1 - var(--p))));
  opacity: calc((1 - var(--a) * .26) * .45 * (1 - var(--p))); }
@media (prefers-reduced-motion: reduce) { .ec-echo { display: none; } }
`;
