'use client';
// Home hero (v32): the film alone, full bleed, like an Apple product page: a silent flash-cut teaser
// (motion/deo-teaser, rendered from code) plays once and holds on its end card, the logo over DEO MATRIX.
// No text over it; the tagline stays as a visually hidden h1 for search and screen readers.
// The 16:9 cut plays on landscape screens, the 9:16 cut on phones and portrait tablets. Reduced motion, data saver,
// a low-memory phone or a refused autoplay show the end card as a still. The button pauses, plays and replays.
import { useEffect, useRef, useState } from 'react';
import { company } from '@/content/site';
import { useT } from '@/i18n/client';

export default function HeroStage() {
  const { t } = useT();
  const film = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = film.current;
    if (!v) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2) {
      setStill(true);
      return;
    }
    v.muted = true;
    v.src = matchMedia('(max-width: 734px), (orientation: portrait)').matches ? '/videos/hero-teaser-mobile.mp4' : '/videos/hero-teaser.mp4';
    v.play().catch(() => setStill(true));
  }, []);

  const toggle = () => {
    const v = film.current;
    if (!v) return;
    if (v.paused || v.ended) v.play().catch(() => {}); else v.pause();
  };

  return (
    <section id="top" aria-labelledby="hero-title" className={`hs${still ? ' hs-is-still' : ''}`}>
      <style>{CSS}</style>
      <h1 id="hero-title" className="sr-only">{t(company.tagline)}</h1>
      <video ref={film} className="hs-film" muted playsInline preload="auto" aria-hidden="true"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      <picture className="hs-still">
        <source media="(max-width: 734px), (orientation: portrait)" srcSet="/images/posters/hero-teaser-mobile.webp" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/posters/hero-teaser.webp" alt="" />
      </picture>
      <button type="button" className="hs-toggle" onClick={toggle} aria-label={playing ? t('Pause animation') : t('Play animation')}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" /> : <path d="M8 5v14l11-7z" fill="currentColor" />}</svg>
      </button>
    </section>
  );
}

const CSS = `
.hs { position: relative; height: 100svh; min-height: 560px; overflow: hidden; background: #000; }
.hs-film, .hs-still, .hs-still img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
/* the still (the film's end card) shows only when the film does not play */
.hs-still { display: none; }
.hs-is-still .hs-still { display: block; }
.hs-is-still .hs-film, .hs-is-still .hs-toggle { display: none; }
/* bottom-right, as on apple.com; dark fill keeps the icon readable over the film's white and blue frames */
.hs-toggle { position: absolute; z-index: 1; right: clamp(16px, 3vw, 40px); bottom: clamp(16px, 3vw, 40px); width: 44px; height: 44px;
  display: grid; place-items: center; border: 0; border-radius: 50%; cursor: pointer; color: #fff;
  background: rgba(0,0,0,.6); box-shadow: inset 0 0 0 1px rgba(255,255,255,.28);
  transition: background .2s; }
.hs-toggle:hover { background: rgba(40,40,44,.7); }
.hs-toggle:focus-visible { outline: 2px solid var(--action, #2997FF); outline-offset: 3px; }
.hs-toggle svg { width: 18px; height: 18px; }
`;
