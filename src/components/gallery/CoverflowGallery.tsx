'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { type DivisionId, divisionById, servicesIn, enquireHref } from '@/content/services-catalog';
import { waLink } from '@/content/site';

const serviceImages: Record<string, string> = {
  CRP: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&h=600&fit=crop',
  CRG: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&h=600&fit=crop',
  CTR: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&h=600&fit=crop',
  ITR: 'https://images.unsplash.com/photo-1554224154-22dec7ec8818?w=800&h=600&fit=crop',
  VTR: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&h=600&fit=crop',
  CUR: 'https://images.unsplash.com/photo-1551135049-8a33b5883817?w=800&h=600&fit=crop',
  SEC: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&h=600&fit=crop',
  F15: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=600&fit=crop',
  F20: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=800&h=600&fit=crop',
  F13: 'https://images.unsplash.com/photo-1664575602554-2087b04935a5?w=800&h=600&fit=crop',
  F03: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=800&h=600&fit=crop',
  F06: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop',
  STR: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop',
  CTFR: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=600&fit=crop',
  CTFN: 'https://images.unsplash.com/photo-1579532536935-619928decd08?w=800&h=600&fit=crop',
  CTFV: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&h=600&fit=crop',
  CTFG: 'https://images.unsplash.com/photo-1565688534245-05d6b5be184a?w=800&h=600&fit=crop',
  CTFS: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=600&fit=crop',
  VTF: 'https://images.unsplash.com/photo-1554224311-beee415c201f?w=800&h=600&fit=crop',
  STF: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&h=600&fit=crop',
  WTF: 'https://images.unsplash.com/photo-1518458028785-8fbcd101ebb9?w=800&h=600&fit=crop',
  ITFA: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop',
  ITFPP: 'https://images.unsplash.com/photo-1434626881859-194d67b2b86f?w=800&h=600&fit=crop',
  ITFP: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&h=600&fit=crop',
  ITFB: 'https://images.unsplash.com/photo-1591696205602-2f950c417cb9?w=800&h=600&fit=crop',
  ITFD: 'https://images.unsplash.com/photo-1423666639041-f56000c27a9a?w=800&h=600&fit=crop',
  ITFC: 'https://images.unsplash.com/photo-1560472355-536de3962603?w=800&h=600&fit=crop',
  DFM: 'https://images.unsplash.com/photo-1554224155-3a58922a22c3?w=800&h=600&fit=crop',
  FSP: 'https://images.unsplash.com/photo-1543286386-713bdd548da4?w=800&h=600&fit=crop',
  EAR: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop',
  IAR: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=800&h=600&fit=crop',
  SAR: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop',
  VPR: 'https://images.unsplash.com/photo-1556742111-a301076d9d18?w=800&h=600&fit=crop',
  LPL: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&h=600&fit=crop',
  LPR: 'https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?w=800&h=600&fit=crop',
};

const fallbackImage = 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=600&fit=crop';

/**
 * Card look for one carousel. Every field is optional; the defaults suit the site.
 * Lengths are CSS values, so clamp() keeps a size responsive.
 */
export type CoverflowLook = {
  /** Card width. */
  width?: string;
  /** Card aspect ratio, e.g. '4 / 3' or '3 / 4'. */
  ratio?: string;
  /** Distance between card centres, as a fraction of the card width. Smaller means more overlap. */
  spacing?: number;
  /** Corner radius of the card. */
  radius?: string;
  /** Frame (bezel) thickness around the image, and its colour. */
  frame?: string;
  frameColor?: string;
  /** Shadow under every card. */
  shadow?: string;
  /** Scale of the cards next to the centre one (0 to 1); each further card shrinks by the same factor. */
  sideScale?: number;
  /** Opacity of the cards next to the centre one (0 to 1), compounded the same way. */
  sideOpacity?: number;
  /** How far the side cards turn, in degrees, and how far back they sit, in px. */
  tilt?: number;
  depth?: number;
  /** Cards shown on each side of the centre. Fewer are shown when the division has too few services. */
  visible?: number;
  /** Time on each card in ms. 0 turns autoplay off. */
  autoplay?: number;
};

const DEFAULT_LOOK: Required<CoverflowLook> = {
  width: 'clamp(280px, 42vw, 640px)', ratio: '4 / 3', spacing: 0.62, radius: '24px', frame: '0px', frameColor: 'transparent',
  shadow: '0 24px 48px -18px rgba(0,0,0,.38)', sideScale: 0.84, sideOpacity: 0.72, tilt: 22, depth: 110, visible: 2, autoplay: 3200,
};

const mod = (n: number, m: number) => ((n % m) + m) % m;
/** Signed distance from card i to position p on a ring of n cards, in [-n/2, n/2). */
const ringOffset = (i: number, p: number, n: number) => mod(i - p + n / 2, n) - n / 2;

type Drag = { id: number; x: number; start: number; step: number; lastX: number; lastT: number; v: number; moved: boolean; target: number; raf: number };

export default function CoverflowGallery({ division, look }: { division: DivisionId; look?: CoverflowLook }) {
  const L = { ...DEFAULT_LOOK, ...look };
  const services = servicesIn(division);
  const info = divisionById(division);
  const N = services.length;
  // The ring wraps out of sight: a card must fade to nothing before it can swap sides.
  const vis = Math.max(1, Math.min(L.visible, Math.floor((N - 1) / 2) - 1));

  const [pos, setPos] = useState(0); // position on the ring; fractional while dragging
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState(false);
  const [keyFocus, setKeyFocus] = useState(false);
  const [inView, setInView] = useState(false);
  const [entered, setEntered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const posRef = useRef(pos);
  posRef.current = pos;
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);

  const active = mod(Math.round(pos), N);
  const autoplay = L.autoplay > 0 && !reduced;
  const running = autoplay && !userPaused && !hover && !keyFocus && !dragging && inView;

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const f = () => setReduced(mq.matches);
    f();
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);

  // Entrance once; autoplay only while the carousel is on screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting);
      if (e.isIntersecting) setEntered(true);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const step = useCallback((dir: number) => setPos((p) => Math.round(p) + dir), []);
  const goTo = useCallback((i: number) => setPos((p) => { const r = Math.round(p); return r + ringOffset(i, r, N); }), [N]);

  // Trackpad / wheel: continuous two-finger scroll drives fractional position, settles on nearest card.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('.cf-card');
    const stepPx = (card?.offsetWidth || 320) * L.spacing;
    let settle: number | undefined;
    const onWheel = (e: WheelEvent) => {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!dx) return;
      e.preventDefault();
      setPos((p) => p + dx / stepPx);
      clearTimeout(settle);
      settle = window.setTimeout(() => setPos((p) => Math.round(p)), 120);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => { el.removeEventListener('wheel', onWheel); clearTimeout(settle); };
  }, [L.spacing]);

  // Drag: the ring follows the pointer, then settles on the nearest card, carried on by a flick.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    suppressClick.current = false;
    const card = e.currentTarget.querySelector<HTMLElement>('.cf-card');
    drag.current = { id: e.pointerId, x: e.clientX, start: Math.round(posRef.current), step: (card?.offsetWidth || 320) * L.spacing,
      lastX: e.clientX, lastT: e.timeStamp, v: 0, moved: false, target: Math.round(posRef.current), raf: 0 };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      d.moved = true;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const dt = e.timeStamp - d.lastT;
    if (dt > 0) d.v = 0.7 * ((e.clientX - d.lastX) / dt) + 0.3 * d.v;
    d.lastX = e.clientX; d.lastT = e.timeStamp;
    // One update per frame: pointer events can arrive faster than the screen refreshes.
    d.target = d.start - dx / d.step;
    if (!d.raf) d.raf = requestAnimationFrame(() => { d.raf = 0; setPos(d.target); });
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    if (d.raf) cancelAnimationFrame(d.raf);
    if (!d.moved) return;
    suppressClick.current = true;
    const projected = d.target - (d.v * 140) / d.step;
    setPos(Math.max(d.start - 3, Math.min(d.start + 3, Math.round(projected))));
    setDragging(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); step(k === 'ArrowRight' ? 1 : -1); }
    else if (k === 'Home') { e.preventDefault(); goTo(0); }
    else if (k === 'End') { e.preventDefault(); goTo(N - 1); }
  };

  const cardStyle = (i: number): React.CSSProperties => {
    const o = ringOffset(i, pos, N);
    const a = Math.abs(o);
    const edge = Math.max(0, Math.min(1, vis + 1 - a));
    return {
      '--o': o, '--oc': Math.max(-1, Math.min(1, o)), '--a': Math.min(a, vis + 1),
      '--s': Math.pow(L.sideScale, Math.min(a, vis + 1)),
      opacity: edge * Math.pow(L.sideOpacity, Math.min(a, vis)),
      zIndex: 100 - Math.round(a * 10),
      pointerEvents: edge > 0.5 ? 'auto' : 'none',
    } as React.CSSProperties;
  };

  const [rw, rh] = L.ratio.split('/').map((n) => parseFloat(n) || 1);
  const vars = {
    '--cw': L.width, '--rw': rw, '--rh': rh ?? 1, '--ratio': L.ratio, '--spacing': L.spacing, '--radius': L.radius, '--frame': L.frame,
    '--frame-color': L.frameColor, '--shadow': L.shadow, '--tilt': `${-L.tilt}deg`, '--depth': `${-L.depth}px`, '--autoplay': `${L.autoplay}ms`,
  } as React.CSSProperties;

  const current = services[active];
  const themeClass = info?.theme === 'dark' ? 's-black' : 's-white';
  const cls = ['cf-section', themeClass, entered && 'is-entered', dragging && 'is-dragging', running && 'is-running', autoplay && 'has-autoplay', reduced && 'is-reduced']
    .filter(Boolean).join(' ');

  return (
    <section id={division} className="cf-shell" aria-labelledby={`cf-${division}-title`}>
      <style>{CSS}</style>
      <div ref={sectionRef} className={cls} style={vars}>

      <div className="cf-header pm-wrap pm-head reveal">
        <p className="pm-kicker">{N} services</p>
        <h2 id={`cf-${division}-title`} className="pm-h2">{info?.shortName}.</h2>
        <p className="pm-lead">{info?.intro}</p>
      </div>

      <div
        className="cf-body"
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHover(true); }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHover(false); }}
        onFocus={(e) => setKeyFocus(e.target.matches(':focus-visible'))}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setKeyFocus(false); }}
      >
        <div
          ref={stageRef}
          className="cf-stage"
          tabIndex={0}
          role="listbox"
          aria-label={`${info?.name} services. Use the arrow keys to browse.`}
          aria-activedescendant={`cf-${division}-${current?.code}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(e) => { if (suppressClick.current) { e.stopPropagation(); suppressClick.current = false; } }}
          onKeyDown={onKeyDown}
          onDragStart={(e) => e.preventDefault()}
        >
          <div className="cf-track">
            {services.map((s, i) => (
              <div
                key={s.code}
                id={`cf-${division}-${s.code}`}
                className={`cf-card${i === active ? ' is-active' : ''}`}
                style={cardStyle(i)}
                role="option"
                aria-selected={i === active}
                aria-label={s.name}
                onClick={() => goTo(i)}
              >
                <div className="cf-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={serviceImages[s.code] || fallbackImage} alt="" draggable={false}
                    loading={Math.abs(ringOffset(i, 0, N)) <= vis + 1 ? 'eager' : 'lazy'} />
                  <span className="cf-chip" aria-hidden="true">{s.code}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="cf-info container-x" aria-live={running ? 'off' : 'polite'}>
          <div key={current?.code} className="cf-info-in">
            <span className="cf-code">{current?.code} · {active + 1} of {N}</span>
            <h3 className="cf-name">{current?.name}</h3>
            <p className="cf-desc">{current?.description}</p>
          </div>
          <div className="cf-actions">
            <a className="btn btn-primary" href={enquireHref(current?.code || '')}>Enquire</a>
            <a className="btn btn-secondary" href={waLink(`Hi Matrix, I need ${current?.code} - ${current?.name}.`)} data-loc="coverflow">WhatsApp</a>
          </div>
        </div>

        <div className="cf-nav container-x">
          <button type="button" className="cf-round" aria-label="Previous service" onClick={() => step(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <div className="cf-dots">
            {services.map((s, i) => (
              <button key={s.code} type="button" className="cf-dot" aria-label={`Show ${s.name}`} aria-current={i === active}
                onClick={() => goTo(i)}
                onAnimationEnd={(e) => { if (e.animationName === 'cf-fill') step(1); }} />
            ))}
          </div>
          <button type="button" className="cf-round" aria-label="Next service" onClick={() => step(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
          {autoplay && (
            <button type="button" className="cf-round cf-play" aria-label={userPaused ? 'Play slideshow' : 'Pause slideshow'}
              aria-pressed={userPaused} onClick={() => setUserPaused((v) => !v)}>
              {userPaused
                ? <svg viewBox="0 0 24 24" aria-hidden="true"><path className="fill" d="M8 5.5v13l10.5-6.5z" /></svg>
                : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12" /></svg>}
            </button>
          )}
        </div>
      </div>
      </div>
    </section>
  );
}

const CSS = `
/* Each division is one full-width card on a grey page: 30px gutters (16px on phones), lifts slightly on hover. */
.cf-shell { background: #F5F5F7; padding: 12px 30px; }
:not(.cf-shell) + .cf-shell { padding-top: 30px; }
.cf-shell:last-of-type { padding-bottom: 30px; }
.cf-section { --ease: cubic-bezier(.22,1,.36,1); --glide: cubic-bezier(.25,.8,.25,1); --step: calc(var(--tw) * var(--spacing));
  /* Card width is capped by screen height too, so a whole division fits a laptop screen. */
  --th: min(36svh, max(220px, calc(100svh - 540px))); --tw: min(var(--cw), calc(var(--th) * var(--rw) / var(--rh)));
  max-width: 2000px; margin: 0 auto; padding: clamp(32px, 5.5svh, 64px) 0; overflow: hidden; border-radius: 28px;
  box-shadow: 0 1px 2px rgba(0,0,0,.03); transition: transform .55s var(--ease), box-shadow .55s var(--ease); }
@media (hover: hover) and (pointer: fine) {
  .cf-section:hover { transform: translateY(-4px); box-shadow: 0 2px 4px rgba(0,0,0,.04), 0 30px 60px -30px rgba(0,30,80,.25); }
  .cf-section.s-black:hover { box-shadow: 0 2px 4px rgba(0,0,0,.08), 0 30px 60px -28px rgba(0,0,0,.55); }
  .cf-section.is-dragging { transform: none; }
}
.cf-header { margin-bottom: 0; }
.cf-header .pm-kicker { margin-bottom: 4px; }
.cf-header .pm-h2 { font-size: clamp(30px, min(3.8vw, 6.4svh), 56px); }
.cf-header .pm-lead { max-width: 860px; margin-top: 8px; font-size: clamp(17px, min(1.5vw, 2.6svh), 21px); }

/* Stage: the centre card faces you, the rest turn away and sink back. */
.cf-stage { position: relative; padding: clamp(16px, 3svh, 32px) 0 clamp(20px, 3.6svh, 36px); perspective: 1400px; touch-action: pan-y; overscroll-behavior-x: contain;
  cursor: grab; user-select: none; -webkit-user-select: none; outline: none;
  opacity: 0; transform: scale(.94); transition: opacity .7s var(--ease), transform .7s var(--ease); }
.is-entered .cf-stage { opacity: 1; transform: none; }
.is-dragging .cf-stage { cursor: grabbing; }
.cf-track { position: relative; width: var(--tw); aspect-ratio: var(--ratio); margin: 0 auto; transform-style: preserve-3d; }
.cf-card { position: absolute; inset: 0; cursor: pointer; border-radius: var(--radius); will-change: transform, opacity;
  transform: translateX(calc(var(--o) * var(--step))) translateZ(calc(var(--a) * var(--depth))) rotateY(calc(var(--oc) * var(--tilt))) scale(var(--s));
  transition: transform .26s var(--glide), opacity .26s var(--glide); backface-visibility: hidden; }
.is-dragging .cf-card, .is-reduced .cf-card { transition: none; }
.cf-card.is-active { cursor: grab; }
.cf-frame { position: relative; width: 100%; height: 100%; box-sizing: border-box; padding: var(--frame); background: var(--frame-color);
  border-radius: var(--radius); box-shadow: var(--shadow); overflow: hidden; }
.cf-frame img { display: block; width: 100%; height: 100%; object-fit: cover; pointer-events: none; background: var(--surface);
  border-radius: calc(var(--radius) - var(--frame)); }
.cf-chip { position: absolute; left: calc(var(--frame) + 14px); top: calc(var(--frame) + 14px); padding: 4px 10px; border-radius: 980px;
  font-size: 12px; font-weight: 600; letter-spacing: .04em; color: #1D1D1F; background: rgba(255,255,255,.86);
  -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
.cf-stage:focus-visible .cf-card.is-active .cf-frame { outline: 3px solid var(--action); outline-offset: 4px; }

/* Details of the centre card. */
.cf-info { text-align: center; min-height: clamp(130px, 18svh, 190px); opacity: 0; transform: translateY(16px);
  transition: opacity .5s ease-out .25s, transform .5s ease-out .25s; }
.is-entered .cf-info { opacity: 1; transform: none; }
.cf-info-in { animation: cf-in .2s var(--glide); }
/* Wide screens: name and description on the left, actions on the right, so the cards can be bigger. */
@media (min-width: 1069px) {
  .cf-info { display: flex; align-items: center; justify-content: space-between; gap: 48px; text-align: left; min-height: 0; }
  .cf-info-in { min-height: clamp(92px, 12svh, 120px); display: flex; flex-direction: column; justify-content: center; }
  .cf-desc { margin-left: 0; }
  .cf-actions { margin-top: 0; flex-shrink: 0; }
}
@keyframes cf-in { from { opacity: 0; transform: translateY(4px); } }
.cf-code { display: inline-block; font-size: 15px; font-weight: 600; color: var(--action); margin-bottom: 4px; font-variant-numeric: tabular-nums; }
.cf-name { font-size: clamp(24px, min(2.8vw, 4.6svh), 40px); font-weight: 600; line-height: 1.08; letter-spacing: -0.03em; margin: 0; text-wrap: balance; }
.cf-desc { font-size: 17px; line-height: 1.5; color: var(--muted); margin: 8px auto 0; max-width: 640px; }
.cf-actions { display: flex; justify-content: center; gap: 12px; margin-top: clamp(14px, 2.4svh, 24px); }

/* Controls. The active dot doubles as the autoplay timer; when its fill ends, the next card comes in. */
.cf-nav { display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: clamp(12px, 2.4svh, 28px); }
.cf-round { display: grid; place-items: center; width: 44px; height: 44px; flex: none; border-radius: 50%; border: 1px solid var(--border);
  background: var(--surface); color: var(--text); cursor: pointer; transition: background .2s, border-color .2s, color .2s; }
.cf-round svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.cf-round svg .fill { fill: currentColor; stroke: none; }
.cf-round:hover { border-color: var(--text); }
.cf-round:focus-visible, .cf-dot:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }
.cf-play { margin-left: 4px; }
.cf-dots { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; justify-content: center; max-width: 420px; }
.cf-dot { position: relative; width: 24px; height: 24px; border: 0; padding: 0; background: none; cursor: pointer; }
.cf-dot::before { content: ''; position: absolute; left: 50%; top: 50%; width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 4px;
  background: var(--muted); opacity: .45; transition: width .3s var(--ease), margin .3s var(--ease), opacity .3s; }
.cf-dot:hover::before { opacity: .8; }
.cf-dot[aria-current="true"] { width: 40px; }
.cf-dot[aria-current="true"]::before { width: 28px; margin-left: -14px; opacity: .3; }
.cf-dot[aria-current="true"]::after { content: ''; position: absolute; left: 6px; top: 50%; width: 28px; height: 8px; margin-top: -4px;
  border-radius: 4px; background: var(--action); transform-origin: left; }
.has-autoplay .cf-dot[aria-current="true"]::after { animation: cf-fill var(--autoplay) linear forwards; animation-play-state: paused; }
.is-running .cf-dot[aria-current="true"]::after { animation-play-state: running; }
@keyframes cf-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }

@media (max-width: 734px) {
  .cf-shell { padding: 8px 16px; }
  :not(.cf-shell) + .cf-shell { padding-top: 16px; }
  .cf-shell:last-of-type { padding-bottom: 16px; }
  .cf-section { padding: 56px 0 48px; border-radius: 22px; --th: 999px; --tw: min(80vw, 440px); }
  .cf-info { min-height: 200px; }
  .cf-stage { padding: 28px 0 36px; }
  .cf-desc { font-size: 16px; }
  /* Dots get their own row; the arrows and play button sit centred below. The arrows are the full-size targets. */
  .cf-nav { flex-wrap: wrap; row-gap: 16px; }
  .cf-dots { order: -1; flex-basis: 100%; max-width: none; gap: 2px; }
  .cf-dot { width: 22px; }
  .cf-dot[aria-current="true"] { width: 36px; }
  .cf-dot[aria-current="true"]::after { left: 4px; }
  .cf-play { margin-left: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .cf-stage, .cf-info, .cf-section { transition: none; }
  .cf-section:hover { transform: none; }
  .cf-info-in { animation: none; }
}
`;
