'use client';
// TIN Registration hero: Apple-style rounded video tile (like apple.com/airpods).
// A large rounded tile with 30px side gutters and a muted looping video. Title and copy sit bottom-left
// over a dark fade, the actions bottom-right, and a play/pause button top-right.
// The video pauses off screen and never autoplays for reduced-motion users (poster frame only).
import { useEffect, useRef, useState } from 'react';

type Props = {
  src: string;
  /** Optional 4:5 cut for phones (served below 735px wide). */
  srcMobile?: string;
  poster: string;
  /** Poster for the phone cut. */
  posterMobile?: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  note?: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
};

export default function TinHeroVideo({ src, srcMobile, poster, posterMobile, eyebrow, title, subtitle, note, primary, secondary }: Props) {
  const tile = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const userPaused = useRef(false);

  useEffect(() => {
    const v = video.current, el = tile.current;
    if (!v || !el) return;
    if (posterMobile && matchMedia('(max-width: 734px)').matches) v.poster = posterMobile;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) { userPaused.current = true; return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !userPaused.current) v.play().catch(() => {});
      else if (!e.isIntersecting) v.pause();
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [posterMobile]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) { userPaused.current = false; v.play().catch(() => {}); }
    else { userPaused.current = true; v.pause(); }
  };

  return (
    <section aria-labelledby="tin-title" className="tvh">
      <style>{css}</style>
      <div ref={tile} className="tvh-tile">
        <video
          ref={video}
          className="tvh-video"
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        >
          {srcMobile && <source src={srcMobile} type="video/mp4" media="(max-width: 734px)" />}
          <source src={src} type="video/mp4" />
        </video>
        <div className="tvh-shade" aria-hidden="true" />
        <button type="button" className="tvh-toggle" onClick={toggle} aria-label={playing ? 'Pause background video' : 'Play background video'}>
          {playing
            ? <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx="1" fill="currentColor" /><rect x="9.5" y="2.5" width="3" height="11" rx="1" fill="currentColor" /></svg>
            : <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4.5 2.8v10.4a.8.8 0 0 0 1.2.7l8.4-5.2a.8.8 0 0 0 0-1.4L5.7 2.1a.8.8 0 0 0-1.2.7z" fill="currentColor" /></svg>}
        </button>
        <div className="tvh-foot">
          <div className="tvh-copy">
            <p className="tvh-eyebrow">{eyebrow}</p>
            <h1 id="tin-title" className="tvh-title">{title}</h1>
            <p className="tvh-sub">{subtitle}</p>
            {note && <p className="tvh-note">{note}</p>}
          </div>
          <div className="tvh-cta">
            <a className="tvh-btn tvh-btn-solid" href={primary.href}>{primary.label}</a>
            {secondary && <a className="tvh-btn tvh-btn-ghost" href={secondary.href}>{secondary.label}</a>}
          </div>
        </div>
      </div>
    </section>
  );
}

const css = `
.tvh { background: var(--bg-gray, #F5F5F7); padding: 12px 30px 0; }
.tvh-tile {
  position: relative; isolation: isolate; overflow: hidden; margin: 0 auto; max-width: 2000px;
  border-radius: 18px; background: #05070f; color: #F5F5F7;
  aspect-ratio: 1380 / 756; min-height: 520px; max-height: calc(100svh - var(--nav-h) - 40px);
}
.tvh-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 65% 50%; z-index: -2; }
.tvh-shade { position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background:
    linear-gradient(0deg, rgba(3,6,16,.78) 0%, rgba(3,6,16,.35) 32%, rgba(3,6,16,0) 58%),
    linear-gradient(90deg, rgba(3,6,16,.45) 0%, rgba(3,6,16,0) 45%); }
.tvh-toggle { position: absolute; top: 20px; right: 20px; width: 36px; height: 36px; border-radius: 50%; border: 0;
  display: grid; place-items: center; cursor: pointer; color: #1D1D1F; background: rgba(232,232,237,.72);
  -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); transition: background .2s; }
.tvh-toggle:hover { background: rgba(255,255,255,.9); }
.tvh-toggle:focus-visible { outline: 3px solid #2997FF; outline-offset: 3px; }
.tvh-foot { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: flex-end; justify-content: space-between;
  gap: 24px; padding: 0 48px 44px; }
.tvh-copy { max-width: 640px; }
.tvh-eyebrow { margin: 0 0 6px; font-size: 17px; font-weight: 600; color: #A1C9FF; }
.tvh-title { margin: 0; font-size: clamp(44px, 6.2vw, 80px); line-height: 1.02; font-weight: 600; letter-spacing: -0.03em; color: #fff; }
.tvh-sub { margin: 14px 0 0; font-size: clamp(19px, 1.9vw, 24px); line-height: 1.25; font-weight: 600; letter-spacing: -0.01em; color: #fff; }
.tvh-note { margin: 14px 0 0; font-size: 17px; line-height: 1.4; color: rgba(245,245,247,.82); }
.tvh-cta { display: flex; gap: 14px; flex-shrink: 0; }
.tvh-btn { display: inline-flex; align-items: center; min-height: 44px; padding: 0 20px; border-radius: 980px; font-size: 17px; font-weight: 400;
  text-decoration: none; white-space: nowrap; transition: background .2s, color .2s; }
.tvh-btn-solid { background: #fff; color: #1D1D1F; }
.tvh-btn-solid:hover { background: #E8E8ED; }
.tvh-btn-ghost { color: #fff; box-shadow: inset 0 0 0 1px rgba(255,255,255,.85); }
.tvh-btn-ghost:hover { background: #fff; color: #1D1D1F; }
.tvh-btn:focus-visible { outline: 3px solid #2997FF; outline-offset: 3px; }

@media (max-width: 1068px) { .tvh-foot { padding: 0 36px 36px; } }
@media (max-width: 734px) {
  .tvh { padding: 8px 16px 0; }
  .tvh-tile { aspect-ratio: 4 / 5; min-height: 0; max-height: none; }
  /* The phone file is already a 4:5 cut centred on the subject. */
  .tvh-video { object-position: 50% 50%; }
  .tvh-foot { flex-direction: column; align-items: flex-start; padding: 0 22px 24px; gap: 18px; }
  .tvh-shade { background: linear-gradient(0deg, rgba(3,6,16,.92) 0%, rgba(3,6,16,.78) 34%, rgba(3,6,16,.25) 62%, rgba(3,6,16,0) 78%); }
  .tvh-eyebrow { font-size: 14px; color: #CFE3FF; }
  .tvh-title { font-size: 40px; }
  .tvh-sub { margin-top: 8px; font-size: 19px; }
  .tvh-note { display: none; }
  .tvh-cta { gap: 10px; }
  .tvh-btn { min-height: 40px; padding: 0 16px; font-size: 15px; }
  .tvh-toggle { top: 14px; right: 14px; }
}
@media (prefers-reduced-motion: reduce) { .tvh-toggle, .tvh-btn { transition: none; } }
`;
