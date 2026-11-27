'use client';
// Minimal preloader: a progress line and counter, ~2s. First visit only; replays on logo click.
import { useCallback, useEffect, useRef, useState } from 'react';

export const INTRO_KEY = 'matrix-intro';
export const REPLAY_KEY = 'matrix-intro-replay';
export const introScript = `try{var r=sessionStorage.getItem('${REPLAY_KEY}');if((r||!localStorage.getItem('${INTRO_KEY}'))&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro-on','intro-lock')}catch(e){}`;

export function replayIntro() {
  window.dispatchEvent(new Event('matrix:intro'));
}

const DURATION = 2000;

export default function Intro() {
  const [phase, setPhase] = useState<'off' | 'on' | 'out'>('off');
  const [pct, setPct] = useState(0);
  const raf = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; cancelAnimationFrame(raf.current); };

  const finish = useCallback(() => {
    clear();
    setPct(100);
    setPhase('out');
    document.documentElement.classList.remove('intro-lock');
    timers.current.push(setTimeout(() => { document.documentElement.classList.remove('intro-on'); setPhase('off'); }, 800));
  }, []);

  const start = useCallback(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clear();
    document.documentElement.classList.add('intro-on', 'intro-lock');
    setPhase('on');
    setPct(0);
    try { localStorage.setItem(INTRO_KEY, '1'); sessionStorage.removeItem(REPLAY_KEY); } catch { /* private mode */ }

    const t0 = performance.now();
    const tick = (now: number) => {
      const elapsed = now - t0;
      const progress = Math.min(elapsed / DURATION, 1);
      // Ease-out cubic for smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setPct(Math.round(eased * 100));
      if (progress < 1) { raf.current = requestAnimationFrame(tick); }
      else { timers.current.push(setTimeout(finish, 300)); }
    };
    raf.current = requestAnimationFrame(tick);
  }, [finish]);

  useEffect(() => {
    if (document.documentElement.classList.contains('intro-on')) start();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') finish(); };
    addEventListener('keydown', k);
    addEventListener('matrix:intro', start);
    return () => { clear(); removeEventListener('keydown', k); removeEventListener('matrix:intro', start); };
  }, [start, finish]);

  return (
    <div className={`intro ${phase === 'out' ? 'out' : ''}`} data-intro aria-hidden="true" onClick={finish}>
      <div className="intro-stage">
        <div className="intro-line">
          <div className="intro-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="intro-counter">{pct}</span>
      </div>
    </div>
  );
}
