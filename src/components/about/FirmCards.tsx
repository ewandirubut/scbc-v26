'use client';
// "Our firms" on /about: Apple Store–style alternating white tiles (copy one side, glossy logo badge the other).
// Motion: tiles rise in on scroll and the badge rolls in; on fine pointers the badge tilts toward the cursor. Logos also turn slightly as the tile scrolls past (CSS scroll timeline, where supported).
// Reduced motion: everything is shown static.
import { useEffect, useRef } from 'react';
import type { GroupFirm } from '@/content/site';

type Props = { firms: GroupFirm[]; focus: string[] };

export default function FirmCards({ firms, focus }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.classList.add('fc-ready');

    const targets = el.querySelectorAll<HTMLElement>('.fc-card, .fc-focus');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
    targets.forEach((t) => io.observe(t));

    const off: (() => void)[] = [];
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      el.querySelectorAll<HTMLElement>('.fc-card').forEach((card) => {
        const badge = card.querySelector<HTMLElement>('.fc-badge');
        if (!badge) return;
        const move = (e: PointerEvent) => {
          const r = badge.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          const cx = Math.max(-1, Math.min(1, x * 2 - 1)), cy = Math.max(-1, Math.min(1, y * 2 - 1));
          card.style.setProperty('--ry', `${(cx * 14).toFixed(2)}deg`);
          card.style.setProperty('--rx', `${(-cy * 14).toFixed(2)}deg`);
        };
        const leave = () => { ['--rx', '--ry'].forEach((p) => card.style.removeProperty(p)); };
        card.addEventListener('pointermove', move);
        card.addEventListener('pointerleave', leave);
        off.push(() => { card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); });
      });
    }
    return () => { io.disconnect(); off.forEach((f) => f()); };
  }, []);

  return (
    <div ref={root} className="fc">
      <style>{CSS}</style>
      <div className="fc-head">
        <p className="fc-kicker">Deo Matrix Group</p>
        <h2 id="firms-title" className="fc-h2">Our firms.</h2>
        <p className="fc-lead">Business leadership, associations and independent technology partners.</p>
      </div>

      <ul className="fc-list">
        {firms.map((f, i) => (
          <li key={f.slug}>
            <article className={`fc-card${i % 2 ? ' fc-flip' : ''}`} style={{ '--accent': f.accent } as React.CSSProperties} aria-labelledby={`firm-${f.slug}`}>
              <div className="fc-copy">
                <p className="fc-eyebrow">{f.eyebrow}</p>
                <h3 id={`firm-${f.slug}`} className="fc-name">{f.name}</h3>
                <p className="fc-body">{f.body}</p>
              </div>
              <div className="fc-art" aria-hidden="true">
                <div className="fc-halo" />
                <div className="fc-spin">
                  <div className="fc-badge">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/images/firms/${f.slug}.webp`} alt="" width={480} height={480} loading="lazy" decoding="async" />
                  </div>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <div className="fc-focus">
        <h3 className="fc-focus-title">Professional and entrepreneurial focus</h3>
        <ul className="fc-chips">
          {focus.map((t, i) => <li key={t} className="fc-chip" style={{ '--i': i } as React.CSSProperties}>{t}</li>)}
        </ul>
      </div>
    </div>
  );
}

const CSS = `
.fc { max-width: 1340px; margin: 0 auto; padding: 0 30px; }
.fc-head { text-align: center; max-width: 820px; margin: 0 auto 56px; }
.fc-kicker { margin: 0 0 8px; font-size: 17px; font-weight: 600; color: var(--muted); }
.fc-h2 { margin: 0; font-size: clamp(40px, 5.2vw, 72px); line-height: 1.03; font-weight: 600; letter-spacing: -0.035em; }
.fc-lead { margin: 16px auto 0; max-width: 640px; font-size: clamp(19px, 1.7vw, 24px); line-height: 1.35; color: var(--muted); }

.fc-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 28px; }

/* ── Tile ── */
.fc-card {
  --rx: 0deg; --ry: 0deg;
  position: relative; display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, .85fr); align-items: center; gap: 48px;
  min-height: 460px; padding: 64px 96px; border-radius: 28px; background: #fff; color: #1D1D1F; overflow: hidden;
  box-shadow: 0 1px 2px rgba(0,0,0,.03);
  transition: transform .6s var(--ease), box-shadow .6s var(--ease);
}
.fc-flip .fc-copy { order: 2; }
.fc-eyebrow { margin: 0 0 10px; font-size: clamp(19px, 1.8vw, 26px); font-weight: 600; letter-spacing: -0.01em; color: var(--accent); }
.fc-name { margin: 0; font-size: clamp(34px, 4vw, 60px); line-height: 1.04; font-weight: 600; letter-spacing: -0.035em; color: #0B1533; text-wrap: balance; }
.fc-body { margin: 22px 0 0; max-width: 560px; font-size: clamp(18px, 1.6vw, 24px); line-height: 1.4; color: #1D1D1F; }

/* ── Logo badge ── */
.fc-art { position: relative; display: grid; place-items: center; perspective: 900px; }
.fc-halo {
  position: absolute; width: 78%; aspect-ratio: 1; border-radius: 50%; filter: blur(48px); opacity: .22;
  background: radial-gradient(circle, var(--accent) 0%, transparent 70%);
  transition: opacity .6s var(--ease), transform .6s var(--ease);
}
.fc-spin { width: min(340px, 100%); }
.fc-badge {
  position: relative; border-radius: 50%; transform-style: preserve-3d;
  transform: rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform .5s var(--ease), filter .5s var(--ease);
  filter: drop-shadow(0 26px 34px rgba(0,0,0,.22));
}
.fc-badge img { display: block; width: 100%; height: auto; border-radius: 50%; }

@media (hover: hover) and (pointer: fine) {
  .fc-card:hover { transform: translateY(-4px); box-shadow: 0 2px 6px rgba(0,0,0,.04), 0 34px 70px -34px rgba(0,30,80,.28); }
  .fc-card:hover .fc-badge { transition: transform .18s linear, filter .5s var(--ease); filter: drop-shadow(0 34px 40px rgba(0,0,0,.28)); }
}

/* Slow turn of the badge while the tile crosses the viewport (Chromium / Safari 26+). */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .fc-spin { animation: fc-turn linear both; animation-timeline: view(); animation-range: entry 0% exit 100%; }
    @keyframes fc-turn { from { transform: rotate(-10deg); } to { transform: rotate(10deg); } }
  }
}

/* ── Scroll entrance (only once JS has run, so no-JS shows everything) ── */
.fc-ready .fc-card { opacity: 0; transform: translateY(56px); transition: opacity .9s var(--ease), transform .9s var(--ease), box-shadow .6s var(--ease); }
.fc-ready .fc-card .fc-copy > * { opacity: 0; transform: translateY(18px); transition: opacity .8s var(--ease), transform .8s var(--ease); }
.fc-ready .fc-card .fc-copy > :nth-child(2) { transition-delay: .08s; }
.fc-ready .fc-card .fc-copy > :nth-child(3) { transition-delay: .16s; }
.fc-ready .fc-card .fc-art { opacity: 0; transform: scale(.78) rotate(-24deg); transition: opacity 1s var(--ease) .12s, transform 1.2s cubic-bezier(.2,.9,.25,1.1) .12s; }
.fc-ready .fc-card.in { opacity: 1; transform: none; }
.fc-ready .fc-card.in .fc-copy > * { opacity: 1; transform: none; }
.fc-ready .fc-card.in .fc-art { opacity: 1; transform: none; }
@media (hover: hover) and (pointer: fine) { .fc-ready .fc-card.in:hover { transform: translateY(-4px); } }

/* ── Focus areas ── */
.fc-focus { margin-top: 88px; text-align: center; }
.fc-focus-title { margin: 0; font-size: clamp(26px, 2.6vw, 40px); line-height: 1.1; font-weight: 600; letter-spacing: -0.025em; }
.fc-chips { list-style: none; margin: 32px auto 0; padding: 0; max-width: 1040px; display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.fc-chip {
  padding: 12px 20px; border-radius: 980px; background: #fff; color: #1D1D1F; font-size: 16px; line-height: 1.3;
  border: 1px solid rgba(0,0,0,.06); transition: transform .4s var(--ease), border-color .4s var(--ease), color .4s var(--ease), opacity .7s var(--ease);
}
@media (hover: hover) and (pointer: fine) { .fc-chip:hover { transform: translateY(-2px); border-color: color-mix(in srgb, var(--action) 45%, transparent); color: var(--action); } }
.fc-ready .fc-focus .fc-chip { opacity: 0; transform: translateY(14px); transition-delay: calc(var(--i) * 45ms); }
.fc-ready .fc-focus.in .fc-chip { opacity: 1; transform: none; }
.fc-ready .fc-focus.in .fc-chip:hover { transition-delay: 0s; }

@media (max-width: 1068px) {
  .fc-card { padding: 56px 56px; gap: 32px; min-height: 400px; }
  .fc-spin { width: min(280px, 100%); }
}
@media (max-width: 734px) {
  .fc { padding: 0 16px; }
  .fc-head { margin-bottom: 36px; }
  .fc-list { gap: 16px; }
  .fc-card { grid-template-columns: 1fr; gap: 28px; padding: 40px 28px 44px; min-height: 0; border-radius: 22px; }
  .fc-card .fc-art { order: -1; }
  .fc-flip .fc-copy { order: 0; }
  .fc-spin { width: 190px; }
  .fc-body { margin-top: 14px; }
  .fc-focus { margin-top: 64px; }
  .fc-chip { font-size: 15px; padding: 10px 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .fc-card, .fc-badge, .fc-halo, .fc-chip { transition: none; }
}
`;
