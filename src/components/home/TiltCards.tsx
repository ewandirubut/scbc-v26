'use client';
// Why Matrix tilt cards: 3D cursor tilt with layered depth (image, title, body, accent),
// image parallax and a shadow that follows the tilt (no cursor glow: minimal by design).
// Colours come from the section tokens (--surface, --text, --muted, --border, --action), so the
// cards adapt to s-white / s-gray / s-black. Each card is one <a>, so Tab + Enter works everywhere.
// Pointer tilt runs only on fine pointers without reduced motion; the rAF loop runs only while a
// card is hovered and on screen, and stops once the card settles.
import { useEffect, useRef } from 'react';

export type TiltCard = {
  title: string;
  body: string;
  href: string;
  cta: string;
  image?: string;
  /** Accent colour for the link and hover border. Defaults to the section's --action. */
  accent?: string;
  /** 'dark' renders an inverted card (for the closing call to action). */
  tone?: 'light' | 'dark';
  external?: boolean;
  dataLoc?: string;
};

type Props = {
  items: TiltCard[];
  /** Perspective distance in px. Lower = stronger 3D. */
  perspective?: number;
  /** Maximum tilt in degrees on each axis. */
  maxTilt?: number;
};

type State = { tx: number; ty: number; x: number; y: number; hover: boolean; raf: number; visible: boolean };

export default function TiltCards({ items, perspective = 1100, maxTilt = 9 }: Props) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const cards = Array.from(root.querySelectorAll<HTMLElement>('.wm-card'));
    const states = new Map<HTMLElement, State>();
    const cleanups: (() => void)[] = [];

    const paint = (el: HTMLElement, s: State) => {
      // x, y in -0.5..0.5 relative to the card centre.
      const rx = -s.y * 2 * maxTilt;
      const ry = s.x * 2 * maxTilt;
      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--mx', `${((s.x + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${((s.y + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--px', (s.x * 2).toFixed(3));
      el.style.setProperty('--py', (s.y * 2).toFixed(3));
      el.style.setProperty('--ga', `${(Math.atan2(s.y, s.x) * 180 / Math.PI + 90).toFixed(1)}deg`);
      el.style.setProperty('--gi', Math.min(1, Math.hypot(s.x, s.y) * 2).toFixed(3));
    };

    const tick = (el: HTMLElement) => {
      const s = states.get(el)!;
      s.x += (s.tx - s.x) * 0.14;
      s.y += (s.ty - s.y) * 0.14;
      paint(el, s);
      const settled = Math.abs(s.tx - s.x) < 0.001 && Math.abs(s.ty - s.y) < 0.001;
      s.raf = !s.visible || (settled && !s.hover) ? 0 : requestAnimationFrame(() => tick(el));
    };
    const kick = (el: HTMLElement) => { const s = states.get(el)!; if (!s.raf && s.visible) s.raf = requestAnimationFrame(() => tick(el)); };

    const io = 'IntersectionObserver' in window
      ? new IntersectionObserver((es) => es.forEach((e) => {
          const el = e.target as HTMLElement;
          const s = states.get(el);
          if (!s) return;
          s.visible = e.isIntersecting;
          if (!s.visible && s.raf) { cancelAnimationFrame(s.raf); s.raf = 0; }
        }))
      : null;

    const enable = () => {
      cards.forEach((el) => {
        const s: State = { tx: 0, ty: 0, x: 0, y: 0, hover: false, raf: 0, visible: true };
        states.set(el, s);
        io?.observe(el);
        const move = (ev: PointerEvent) => {
          if (ev.pointerType !== 'mouse' && ev.pointerType !== 'pen') return;
          const r = el.getBoundingClientRect();
          s.tx = (ev.clientX - r.left) / r.width - 0.5;
          s.ty = (ev.clientY - r.top) / r.height - 0.5;
          s.hover = true;
          el.classList.add('is-hover');
          kick(el);
        };
        const leave = () => { s.tx = 0; s.ty = 0; s.hover = false; el.classList.remove('is-hover'); kick(el); };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
        cleanups.push(() => {
          el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerleave', leave);
          if (s.raf) cancelAnimationFrame(s.raf);
          el.classList.remove('is-hover');
          ['--rx', '--ry', '--mx', '--my', '--px', '--py', '--ga', '--gi'].forEach((p) => el.style.removeProperty(p));
        });
      });
      root.classList.add('wm-live');
    };
    const disable = () => { cleanups.splice(0).forEach((f) => f()); io?.disconnect(); states.clear(); root.classList.remove('wm-live'); };
    const sync = () => { disable(); if (fine.matches && !calm.matches) enable(); };

    sync();
    fine.addEventListener('change', sync);
    calm.addEventListener('change', sync);
    return () => { fine.removeEventListener('change', sync); calm.removeEventListener('change', sync); disable(); };
  }, [maxTilt]);

  return (
    <>
      <style>{css}</style>
      <ul ref={ref} className="wm-grid" style={{ ['--wm-persp' as string]: `${perspective}px` }}>
        {items.map((c) => (
          <li key={c.title} className="wm-cell reveal r-scale">
            <a
              className={`wm-card${c.tone === 'dark' ? ' wm-dark' : ''}${c.image ? '' : ' wm-noimg'}`}
              href={c.href}
              data-loc={c.dataLoc}
              {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              style={c.accent ? { ['--wm-accent' as string]: c.accent } : undefined}
            >
              <span className="wm-inner">
                {c.image && (
                  <span className="wm-media" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.image} alt="" width={960} height={540} loading="lazy" decoding="async" />
                  </span>
                )}
                <span className="wm-copy">
                  <span className="wm-title">{c.title}</span>
                  <span className="wm-body">{c.body}</span>
                  <span className="wm-accent">{c.cta}<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3l5 5-5 5" /></svg></span>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

const css = `
.wm-grid { list-style: none; margin: 0; padding: 0; display: grid; gap: 24px; grid-template-columns: 1fr; }
@media (min-width: 640px) { .wm-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (min-width: 1024px) { .wm-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; } }
.wm-cell { perspective: var(--wm-persp, 1100px); display: flex; }
/* Landscape rectangle; aspect-ratio is a minimum, so long copy still grows the card instead of clipping. */
.wm-card { aspect-ratio: 3 / 2; }

.wm-card {
  --wm-accent: var(--action);
  --rx: 0deg; --ry: 0deg; --mx: 50%; --my: 50%; --px: 0; --py: 0; --ga: 180deg; --gi: 0;
  position: relative; display: flex; flex: 1; border-radius: 28px; text-decoration: none;
  color: var(--text); background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--border) 40%, transparent);
  transform-style: preserve-3d;
  transform: rotateX(var(--rx)) rotateY(var(--ry)) translateZ(0);
  box-shadow:
    0 1px 2px rgba(0,0,0,.04),
    calc(var(--px) * -14px) calc(var(--py) * -14px + 18px) 40px -18px rgba(0,0,0,.16);
  transition: box-shadow .35s var(--ease), border-color .35s var(--ease), transform .5s var(--ease);
  outline: none;
}
.wm-live .wm-card { transition: box-shadow .35s var(--ease), border-color .35s var(--ease); }
.wm-live .wm-card:not(.is-hover) { transition: box-shadow .35s var(--ease), border-color .35s var(--ease), transform .6s var(--ease); }
.wm-card.is-hover {
  border-color: color-mix(in srgb, var(--wm-accent) 35%, var(--border));
  box-shadow:
    0 2px 4px rgba(0,0,0,.04),
    calc(var(--px) * -22px) calc(var(--py) * -22px + 30px) 60px -20px rgba(0,0,0,.24),
    0 0 0 1px color-mix(in srgb, var(--wm-accent) 12%, transparent);
}
.wm-card:focus-visible {
  border-color: var(--wm-accent);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--wm-accent) 30%, transparent), 0 24px 48px -20px rgba(0,0,0,.22);
  transform: translateY(-4px);
}

.wm-inner { position: relative; display: flex; flex-direction: column; flex: 1; border-radius: inherit; transform-style: preserve-3d; }
/* No overflow:hidden here: it would flatten preserve-3d and kill the layered depth. Only the image clips. */

.wm-media { display: block; position: relative; aspect-ratio: 16 / 10; overflow: hidden; border-radius: 23px 23px 0 0; transform: translateZ(20px); background: color-mix(in srgb, var(--text) 6%, var(--surface)); }
.wm-media::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 55%, color-mix(in srgb, var(--surface) 55%, transparent)); }
.wm-media img {
  display: block; width: 100%; height: 100%; object-fit: cover;
  transform: scale(1.08) translate3d(calc(var(--px) * -10px), calc(var(--py) * -10px), 0);
  transition: transform .7s var(--ease);
}
.wm-live .wm-card.is-hover .wm-media img { transform: scale(1.16) translate3d(calc(var(--px) * -14px), calc(var(--py) * -14px), 0); transition: transform .9s var(--ease); }
.wm-card:focus-visible .wm-media img { transform: scale(1.14); }

.wm-copy { display: flex; flex-direction: column; flex: 1; padding: 44px 40px 40px; transform-style: preserve-3d; }
.wm-title { display: block; font-size: clamp(24px, 2.1vw, 32px); line-height: 1.12; font-weight: 600; letter-spacing: -0.025em; text-wrap: balance; color: var(--text); transform: translateZ(46px); }
.wm-body { display: block; margin-top: 14px; font-size: 17px; line-height: 1.55; color: var(--muted); transform: translateZ(28px); flex: 1; }
.wm-accent {
  display: inline-flex; align-self: flex-start; align-items: center; gap: 6px; margin-top: 20px;
  padding: 0; border-radius: 999px; font-size: 17px; font-weight: 500; line-height: 1;
  color: var(--wm-accent); background: none;
  transform: translateZ(60px);
  transition: background-color .3s var(--ease), color .3s var(--ease), gap .3s var(--ease);
}
.wm-card.is-hover .wm-accent, .wm-card:focus-visible .wm-accent { gap: 10px; }


/* Inverted closing card */
.wm-dark { --text: #F5F5F7; --muted: #A1A1A6; --surface: #1D1D1F; --border: #3A3A3C; --wm-accent: #2997FF; background: radial-gradient(120% 90% at 0% 0%, #2a2a2e 0%, #1D1D1F 55%, #111113 100%); }
.wm-dark .wm-copy { justify-content: flex-end; min-height: 100%; padding: 44px 40px 40px; }
.wm-dark .wm-title { font-size: clamp(30px, 2.8vw, 40px); line-height: 1.12; letter-spacing: -0.02em; }
.wm-dark .wm-body { flex: 0; }

@media (max-width: 734px) { .wm-copy, .wm-dark .wm-copy { padding: 36px 28px 32px; } .wm-card { border-radius: 22px; } }
@media (prefers-reduced-motion: reduce) {
  .wm-card, .wm-media img, .wm-accent { transition: none !important; }
  .wm-card { transform: none !important; }
  .wm-media img { transform: scale(1.04) !important; }
}
`;
