'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

export type Guide = {
  slug: string; name: string; tagline: string; summary: string; note?: string;
  steps: { title: string; body: string }[]; documents: string[]; codes: { code: string; name: string; href: string }[];
  faqs: { q: string; a: string }[]; quoteHref: string; waHref: string;
};

const MAX_DOCS = 4;
const MAX_CODES = 6;
const MAX_FAQS = 3;
// Per-guide tint of the ring video (CSS hue-rotate, degrees), so each tab feels distinct without six videos.
const HUES = [0, 32, -32, 64, -64, 96];

export default function GuidesTabs({ guides, intro }: { guides: Guide[]; intro?: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState<'left' | 'right'>('right');
  const [animKey, setAnimKey] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);

  // Stage video: plays only on screen, never autoplays for reduced motion, phone posters on small screens.
  useEffect(() => {
    const v = video.current, el = stage.current;
    if (!v || !el) return;
    if (matchMedia('(max-width: 899px)').matches) v.poster = '/images/posters/guides-rings-mobile.webp';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { userPaused.current = true; return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !userPaused.current) v.play().catch(() => {});
      else if (!e.isIntersecting) v.pause();
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggleVideo = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) { userPaused.current = false; v.play().catch(() => {}); }
    else { userPaused.current = true; v.pause(); }
  };

  const updateIndicator = useCallback(() => {
    const r = rail.current;
    const t = tabs.current[active];
    const ind = indicatorRef.current;
    if (!r || !t || !ind) return;
    const rRect = r.getBoundingClientRect();
    const tRect = t.getBoundingClientRect();
    ind.style.width = `${tRect.width}px`;
    ind.style.transform = `translateX(${tRect.left - rRect.left + r.scrollLeft}px)`;
    if (!ind.hasAttribute('data-ready')) ind.setAttribute('data-ready', '');
  }, [active]);

  useEffect(() => {
    updateIndicator();
    const r = rail.current;
    const t = tabs.current[active];
    if (!r || !t || r.scrollWidth <= r.clientWidth) return;
    r.scrollTo({ left: t.offsetLeft - (r.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
  }, [active, updateIndicator]);

  useEffect(() => {
    const ro = new ResizeObserver(updateIndicator);
    if (rail.current) ro.observe(rail.current);
    return () => ro.disconnect();
  }, [updateIndicator]);

  useEffect(() => {
    const fromHash = (scroll: boolean) => {
      const i = guides.findIndex((g) => `#${g.slug}` === location.hash);
      if (i < 0) return;
      setActive(i);
      if (scroll) requestAnimationFrame(() => wrap.current?.scrollIntoView({ block: 'start' }));
    };
    fromHash(true);
    const onHash = () => fromHash(true);
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, [guides]);

  const select = (i: number, focus = false) => {
    if (i === active) return;
    setDir(i > active ? 'right' : 'left');
    setAnimKey((k) => k + 1);
    setActive(i);
    history.replaceState(null, '', `#${guides[i].slug}`);
    if (focus) tabs.current[i]?.focus({ preventScroll: true });
  };

  // Two-finger trackpad swipe (and touch swipe) on the stage: the copy follows the fingers sideways,
  // then glides to the next / previous guide. One switch per gesture, even with trackpad momentum.
  const swipe = useRef<HTMLDivElement>(null);
  const selectRef = useRef(select); selectRef.current = select;
  const activeRef = useRef(active); activeRef.current = active;
  useEffect(() => {
    const el = stage.current, sw = swipe.current;
    if (!el || !sw) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = guides.length;
    let acc = 0, locked = false, endT = 0, lastAbs = 0, lastSwitch = 0;
    const show = (x: number, animate: boolean) => {
      if (calm) return;
      sw.style.transition = animate ? 'transform .32s cubic-bezier(.22,1,.36,1), opacity .32s cubic-bezier(.22,1,.36,1)' : 'none';
      sw.style.transform = `translateX(${x}px)`;
      sw.style.opacity = String(1 - Math.min(Math.abs(x) / 420, 0.55));
    };
    const go = (d: number) => { locked = true; acc = 0; lastSwitch = performance.now(); selectRef.current((activeRef.current + d + n) % n); show(0, true); };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 1) return;
      e.preventDefault();
      const dx = e.deltaX * (e.deltaMode === 1 ? 16 : 1), abs = Math.abs(dx);
      clearTimeout(endT);
      endT = window.setTimeout(() => { acc = 0; locked = false; lastAbs = 0; show(0, true); }, 120);
      // A fresh flick during the previous gesture's momentum (speed jumps up again) unlocks straight away.
      if (locked && abs > 6 && abs > lastAbs * 1.5 && performance.now() - lastSwitch > 220) { locked = false; acc = 0; }
      lastAbs = abs;
      if (locked) return;
      acc += dx;
      if (Math.abs(acc) > 55) go(acc > 0 ? 1 : -1);
      else show(-acc * 0.9, false);
    };
    let down: { x: number; y: number; id: number; horiz: boolean } | null = null;
    const onDown = (e: PointerEvent) => { if (e.pointerType !== 'mouse') down = { x: e.clientX, y: e.clientY, id: e.pointerId, horiz: false }; };
    const onMove = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!down.horiz && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) down.horiz = true;
      if (down.horiz) show(dx * 0.85, false);
    };
    const onUp = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id) return;
      const dx = e.clientX - down.x, h = down.horiz; down = null;
      if (h && Math.abs(dx) > 50) { selectRef.current((activeRef.current + (dx < 0 ? 1 : -1) + n) % n); }
      show(0, true);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', onUp);
    return () => {
      clearTimeout(endT);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp); el.removeEventListener('pointercancel', onUp);
    };
  }, [guides.length]);

  const onKey = (e: React.KeyboardEvent) => {
    const n = guides.length;
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select((next + n) % n, true);
  };

  return (
    <div ref={wrap} className="gt no-reveal">
      <style>{CSS}</style>

      {/* 1. Header card: title */}
      <section className="pm-shell" aria-label="Guides">
        <div className="pm-tile s-white gt-head">
          {intro}
        </div>
      </section>

      {/* 2. Stage: ring video card (Apple Music style). Stays mounted across tabs; text follows the active guide. */}
      <section className="pm-shell" aria-label={guides[active].name}>
        <div ref={stage} className="gt-stage">
          <div className="gt-rail-wrap">
            <div ref={rail} className="gt-rail" role="tablist" aria-label="Service guides" onKeyDown={onKey}>
              <div ref={indicatorRef} className="gt-indicator" aria-hidden="true" />
              {guides.map((g, i) => (
                <button key={g.slug} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`tab-${g.slug}`}
                  aria-selected={i === active} aria-controls={g.slug} tabIndex={i === active ? 0 : -1} className="gt-tab" onClick={() => select(i)}>
                  <span className="gt-tab-n">{String(i + 1).padStart(2, '0')}</span>{g.name}
                </button>
              ))}
            </div>
          </div>
          <video ref={video} className="gt-stage-video" poster="/images/posters/guides-rings.webp" muted loop playsInline preload="metadata"
            aria-hidden="true" tabIndex={-1} style={{ filter: `hue-rotate(${HUES[active % HUES.length]}deg)` }}
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
            <source src="/videos/guides-rings-mobile.mp4" type="video/mp4" media="(max-width: 899px)" />
            <source src="/videos/guides-rings.mp4" type="video/mp4" />
          </video>
          <div ref={swipe} className="gt-swipe">
          <div key={`stage-${active}`} className={`gt-stage-inner gt-in-${dir}`}>
            <p className="gt-stage-label">{guides[active].name}</p>
            <h2 className="gt-stage-title">{guides[active].tagline}</h2>
            <p className="gt-stage-summary">{guides[active].summary}</p>
            <div className="gt-stage-cta">
              <a className="gt-stage-btn gt-stage-btn-solid" href={guides[active].quoteHref}>Request a quote</a>
              <a className="gt-stage-btn gt-stage-btn-ghost" href={guides[active].waHref} data-loc="guide_stage">WhatsApp us</a>
            </div>
          </div>
          </div>
          <button type="button" className="gt-stage-toggle" onClick={toggleVideo} aria-label={playing ? 'Pause background video' : 'Play background video'}>
            {playing
              ? <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx="1" fill="currentColor" /><rect x="9.5" y="2.5" width="3" height="11" rx="1" fill="currentColor" /></svg>
              : <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4.5 2.8v10.4a.8.8 0 0 0 1.2.7l8.4-5.2a.8.8 0 0 0 0-1.4L5.7 2.1a.8.8 0 0 0-1.2.7z" fill="currentColor" /></svg>}
          </button>
        </div>
      </section>

      {/* 3. The active guide as cards: steps in a row, then "What to bring" beside "Common questions" */}
      <div className="pm-shell s-gray gt-panels" ref={panelRef}>
        {guides.map((g, i) => i === active && (
          <section key={`${g.slug}-${animKey}`} id={g.slug} role="tabpanel" aria-labelledby={`tab-${g.slug}`}
            className={`gt-panel gt-active gt-dir-${dir}`}>
            <h3 className="gt-h3">How it works</h3>
            <ol className="gt-steps" style={{ '--cols': Math.min(g.steps.length, 4) } as React.CSSProperties}>
              {g.steps.map((s, n) => (
                <li key={s.title} className="gt-card">
                  <span className="gt-n" aria-hidden="true">{String(n + 1).padStart(2, '0')}</span>
                  <div>
                    <p className="gt-st">{s.title}</p>
                    <p className="gt-sb">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="gt-duo">
              <div className="gt-card gt-bring">
                <h3 className="gt-h3">What to bring</h3>
                <ul className="gt-docs">
                  {g.documents.slice(0, MAX_DOCS).map((d) => <li key={d}>{d}</li>)}
                </ul>
                {g.documents.length > MAX_DOCS && <p className="gt-more">We confirm the full list at your first consultation.</p>}
                {g.codes.length > 0 && (
                  <div className="gt-codes-wrap">
                    <p className="gt-h3" style={{ marginBottom: 10 }}>Job codes</p>
                    <div className="gt-codes" aria-label="Job codes">
                      {g.codes.slice(0, MAX_CODES).map((c) => <a key={c.code} href={c.href} title={c.name}>{c.code}</a>)}
                      {g.codes.length > MAX_CODES && <a className="gt-codes-more" href="/services">+{g.codes.length - MAX_CODES} more</a>}
                    </div>
                  </div>
                )}
                {g.note && <p className="gt-note">{g.note}</p>}
              </div>

              <div className="gt-card gt-faq">
                <h3 className="gt-h3">Common questions</h3>
                {g.faqs.slice(0, MAX_FAQS).map((f) => (
                  <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

const CSS = `
/* ── Container ── */
.gt { scroll-margin-top: var(--nav-h); }

/* ── Tab rail ── */
.gt-head { text-align: center; padding-block: clamp(56px, 9svh, 104px); }
/* Tab rail sits at the top of the dark ring card: frosted dark pill, white thumb */
/* Topic selector: plain numbered text along the bottom of the ring card, thin white underline on the active one */
.gt-rail-wrap { position: absolute; z-index: 3; bottom: clamp(20px, 3.4svh, 36px); left: 80px; right: 80px; display: flex; justify-content: center; }
.gt-rail {
  position: relative; display: flex; gap: 4px; width: max-content; max-width: 100%;
  margin: 0 auto; padding: 0 0 10px; gap: clamp(16px, 2.4vw, 36px);
  background: none; overflow-x: auto; scrollbar-width: none;
}
.gt-rail::-webkit-scrollbar { display: none; }

.gt-indicator {
  position: absolute; bottom: 0; left: 0; top: auto; height: 2px;
  border-radius: 2px; background: #fff;
  transition: transform .4s var(--ease), width .4s var(--ease), opacity .3s;
  z-index: 0; pointer-events: none; opacity: 0;
}
.gt-indicator[data-ready] { opacity: 1; }
.gt-tab {
  position: relative; z-index: 1; flex: none; min-height: 38px; padding: 0;
  border: 0; background: transparent; color: rgba(255,255,255,.55);
  font: inherit; font-size: 14px; font-weight: 500; letter-spacing: -0.006em;
  cursor: pointer; white-space: nowrap;
  transition: color .3s var(--ease);
}
.gt-tab:hover { color: #fff; }
.gt-tab[aria-selected="true"] { color: #fff; font-weight: 600; }
.gt-tab-n { margin-right: 8px; font-size: 12px; font-weight: 600; color: rgba(255,255,255,.45); font-variant-numeric: tabular-nums; }
.gt-tab[aria-selected="true"] .gt-tab-n { color: #2997FF; }
.gt-tab:focus-visible { outline: 3px solid #2997FF; outline-offset: 2px; }

/* ── Panels ── */
.gt-panels { position: relative; overflow: clip; }
.gt-panel { max-width: 2000px; margin: 0 auto; }
.gt-panel { padding: 0; }
.gt-active { display: block; }
.gt-dir-right { animation: gt-slide-right .5s var(--ease) both; }
.gt-dir-left { animation: gt-slide-left .5s var(--ease) both; }

@keyframes gt-slide-right {
  from { opacity: 0; transform: translateX(32px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes gt-slide-left {
  from { opacity: 0; transform: translateX(-32px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes gt-stage-in {
  from { opacity: 0; transform: translateY(18px); filter: blur(6px); }
  to { opacity: 1; transform: none; filter: none; }
}

/* ── Stage (full-bleed ring video) ── */
.gt-stage {
  position: relative; isolation: isolate; overflow: hidden;
  max-width: 2000px; margin: 0 auto; border-radius: 28px; height: clamp(600px, calc(100svh - var(--nav-h, 52px) - 48px), 920px);
  display: grid; place-items: center; background: #000; color: #fff; text-align: center;
}
.gt-stage-video { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; object-fit: fill; transition: filter .6s var(--ease); }
.gt-swipe { position: relative; display: grid; place-items: center; width: 100%; will-change: transform; }
.gt-stage { touch-action: pan-y; }
.gt-stage-inner { position: relative; max-width: 1040px; padding: 0 32px; animation: gt-stage-in .8s var(--ease) both; }
.gt-stage-inner.gt-in-right { animation-name: gt-glide-right; animation-duration: .45s; }
.gt-stage-inner.gt-in-left { animation-name: gt-glide-left; animation-duration: .45s; }
@keyframes gt-glide-right { from { opacity: 0; transform: translateX(70px); filter: blur(4px); } }
@keyframes gt-glide-left { from { opacity: 0; transform: translateX(-70px); filter: blur(4px); } }
.gt-stage-label { margin: 0 0 18px; font-size: 21px; font-weight: 600; letter-spacing: -0.01em; color: rgba(255,255,255,.92); }
.gt-stage-title { margin: 0; font-size: clamp(44px, min(6.2vw, 10svh), 100px); line-height: 1.0; font-weight: 700; letter-spacing: -0.04em; text-wrap: balance; }
.gt-stage-summary { margin: 26px auto 0; max-width: 820px; font-size: clamp(17px, 1.7vw, 24px); line-height: 1.4; font-weight: 500; color: rgba(245,245,247,.86); text-wrap: pretty; }
.gt-stage-cta { margin-top: 40px; display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }
.gt-stage-btn { display: inline-flex; align-items: center; min-height: 54px; padding: 0 34px; border-radius: 980px; font-size: 19px; font-weight: 600;
  text-decoration: none; transition: background .25s var(--ease), color .25s var(--ease), transform .25s var(--ease); }
.gt-stage-btn-solid { background: #fff; color: #1D1D1F; }
.gt-stage-btn-solid:hover { background: #E8E8ED; transform: scale(1.03); }
.gt-stage-btn-ghost { color: #fff; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.8); }
.gt-stage-btn-ghost:hover { background: #fff; color: #1D1D1F; }
.gt-stage-btn:focus-visible, .gt-stage-toggle:focus-visible { outline: 3px solid #2997FF; outline-offset: 3px; }
.gt-stage-toggle { position: absolute; right: 32px; bottom: 32px; width: 44px; height: 44px; border-radius: 50%; border: 0; cursor: pointer;
  display: grid; place-items: center; color: #fff; background: rgba(66,66,69,.72); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); transition: background .2s; }
.gt-stage-toggle:hover { background: rgba(90,90,94,.85); }

/* ── Body ── */
.gt-h3 {
  margin: 0 0 16px; font-size: 13px; font-weight: 600; letter-spacing: .06em;
  text-transform: uppercase; color: var(--muted);
}

/* ── Steps ── */
.gt-panel > .gt-h3 { margin-top: clamp(24px, 4svh, 40px); }
/* cards on the grey page */
.gt-card { background: #fff; border-radius: 28px; padding: clamp(24px, 2.8vw, 40px); box-shadow: 0 1px 2px rgba(0,0,0,.03);
  transition: transform .5s var(--ease), box-shadow .5s var(--ease); }
@media (hover: hover) and (pointer: fine) {
  .gt-card:hover { transform: translateY(-4px); box-shadow: 0 2px 4px rgba(0,0,0,.04), 0 28px 56px -30px rgba(0,30,80,.26); }
}
.gt-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(var(--cols, 4), minmax(0, 1fr)); gap: 24px; }
.gt-steps li { display: flex; flex-direction: column; justify-content: space-between; gap: 28px; min-height: clamp(220px, 28svh, 300px); }
.gt-n { font-size: clamp(40px, 4vw, 64px); line-height: .9; font-weight: 600; letter-spacing: -0.05em; color: var(--action); font-variant-numeric: tabular-nums; }
.gt-st { margin: 0 0 6px; font-size: clamp(20px, 1.7vw, 24px); font-weight: 600; line-height: 1.2; letter-spacing: -0.02em; }
.gt-sb { margin: 0; font-size: 15px; line-height: 1.5; color: var(--muted); }
.gt-duo { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; margin-top: 24px; align-items: stretch; }
.gt-codes-wrap { margin-top: 28px; padding-top: 24px; border-top: 1px solid #E8E8ED; }

/* ── Documents ── */
.gt-docs { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr; gap: 12px; }
.gt-docs li {
  position: relative; padding-left: 30px; font-size: 16px; line-height: 1.45;
}
.gt-docs li::before {
  content: ''; position: absolute; left: 0; top: 2px; width: 18px; height: 18px; border-radius: 50%;
  background: color-mix(in srgb, var(--action) 12%, transparent)
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18'%3E%3Cpath d='M5 9.2l2.6 2.6L13 6.4' fill='none' stroke='%230071E3' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")
    center/18px no-repeat;
}
.gt-more { margin: 10px 0 0; font-size: 13px; color: var(--muted); }

/* ── Codes ── */
.gt-codes { display: flex; flex-wrap: wrap; gap: 6px; }
.gt-codes a {
  display: inline-flex; align-items: center; min-height: 32px; padding: 0 12px;
  border-radius: 8px; border: 1px solid var(--border);
  color: var(--text); font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px; font-weight: 600; text-decoration: none;
  transition: border-color .2s, color .2s, background .2s;
}
.gt-codes a:hover { border-color: var(--action); color: var(--action); background: color-mix(in srgb, var(--action) 5%, transparent); }
.gt-codes a:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }
.gt-codes a.gt-codes-more { font-family: inherit; font-weight: 500; color: var(--action); border-style: dashed; }
.gt-note { margin: 20px 0 0; font-size: 14px; color: var(--muted); }

/* ── FAQ ── */
.gt-faq .gt-h3 { margin-bottom: 0; }
.gt-faq details { border-bottom: 1px solid color-mix(in srgb, var(--border) 60%, transparent); }
.gt-faq summary {
  position: relative; display: flex; align-items: center; min-height: 56px;
  padding: 14px 40px 14px 0; cursor: pointer; list-style: none;
  font-size: 17px; font-weight: 600; line-height: 1.35;
  transition: color .2s;
}
.gt-faq summary:hover { color: var(--action); }
.gt-faq summary::-webkit-details-marker { display: none; }
.gt-faq summary::after {
  content: ''; position: absolute; right: 8px; top: 50%; width: 8px; height: 8px; margin-top: -6px;
  border-right: 2px solid var(--muted); border-bottom: 2px solid var(--muted);
  transform: rotate(45deg); transition: transform .3s var(--ease);
}
.gt-faq details[open] summary::after { transform: rotate(-135deg); margin-top: -2px; }
.gt-faq details[open] summary { color: var(--action); }
.gt-faq details p { margin: 0 0 18px; font-size: 15px; line-height: 1.6; color: var(--muted); max-width: 60ch; }
.gt-faq summary:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }

/* ── Mobile ── */
@media (max-width: 899px) {
  .gt-rail { width: auto; margin: 0; justify-content: flex-start; }
  .gt-rail-wrap { left: 20px; right: 64px; justify-content: flex-start; }
  .gt-stage { height: auto; min-height: min(150vw, 760px); padding: 72px 0 110px; border-radius: 22px; }
  .gt-stage-video { object-fit: cover; }
  /* Dark centre so copy stays readable where the ring passes behind it on narrow screens. */
  .gt-stage::after { content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;
    background: radial-gradient(ellipse 62% 46% at 50% 50%, rgba(0,0,0,.78) 0%, rgba(0,0,0,.55) 55%, rgba(0,0,0,0) 100%); }
  .gt-stage-inner { padding: 0 24px; }
  .gt-stage-label { font-size: 17px; margin-bottom: 12px; }
  .gt-stage-summary { margin-top: 18px; }
  .gt-stage-cta { margin-top: 28px; }
  .gt-stage-btn { min-height: 48px; padding: 0 26px; font-size: 17px; }
  .gt-stage-toggle { right: 16px; bottom: 16px; width: 40px; height: 40px; }
  .gt-steps { grid-template-columns: 1fr 1fr; gap: 16px; }
  .gt-steps li { min-height: 200px; }
  .gt-duo { grid-template-columns: 1fr; gap: 16px; }
  .gt-card { border-radius: 22px; }
}
@media (max-width: 599px) {
  .gt-steps { grid-template-columns: 1fr; }
  .gt-steps li { min-height: 0; }
  .gt-tab { font-size: 13px; min-height: 34px; }
}
@media (prefers-reduced-motion: reduce) {
  .gt-dir-right, .gt-dir-left { animation: none; }
  .gt-stage-inner { animation: none; }
  .gt-stage-video { transition: none; }
  .gt-indicator { transition: none; }
  .gt-card { transition: none; } .gt-card:hover { transform: none; }
}
`;
