'use client';
// Typewriter text: types, pauses, deletes and cycles through sentences.
// Options: typing / deleting speed, human-like variable speed, initial delay, pause, loop (or stop on the last
// sentence), start only when on screen, reverse (types from the right), per-sentence colours, cursor shape,
// colour, blink speed, and hiding the cursor while typing. Size and font come from CSS (inherit / clamp()).
// Accessibility: screen readers get the full list once (sr-only); the moving text is aria-hidden.
// Reduced motion: shows the first sentence, no typing.
import { useEffect, useRef, useState } from 'react';

type Props = {
  texts: string[];
  colors?: string[];
  typeSpeed?: number;        // ms per character
  deleteSpeed?: number;      // ms per character
  variableSpeed?: boolean;   // natural rhythm
  initialDelay?: number;     // ms
  pause?: number;            // ms with the full sentence shown
  loop?: boolean;            // false: stop on the last sentence
  startOnView?: boolean;
  reverse?: boolean;
  cursor?: string | false;   // '|', '_', '▌', '█' … or false to hide
  cursorColor?: 'match' | string;
  blinkMs?: number;
  hideCursorWhileTyping?: boolean;
  className?: string;
};

export default function TypeText({
  texts, colors = [], typeSpeed = 60, deleteSpeed = 32, variableSpeed = true, initialDelay = 300, pause = 1600, loop = true,
  startOnView = true, reverse = false, cursor = '|', cursorColor = 'match', blinkMs = 1000, hideCursorWhileTyping = false, className = '',
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [i, setI] = useState(0);         // sentence index
  const [n, setN] = useState(0);         // characters shown
  const [typing, setTyping] = useState(false);
  const [active, setActive] = useState(!startOnView);
  const [calm, setCalm] = useState(false);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setCalm(true); return; }
    if (!startOnView || !ref.current) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setActive(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [startOnView]);

  useEffect(() => {
    if (!active || calm || !texts.length) return;
    let t = 0, idx = 0, count = 0, phase: 'type' | 'hold' | 'delete' = 'type', alive = true;
    const jitter = (base: number) => (variableSpeed ? base * (0.55 + Math.random() * 0.9) : base);
    const step = () => {
      if (!alive) return;
      const full = texts[idx];
      if (phase === 'type') {
        setTyping(true);
        count += 1; setN(count);
        if (count >= full.length) { phase = 'hold'; setTyping(false); t = window.setTimeout(step, pause); return; }
        t = window.setTimeout(step, jitter(typeSpeed) + (/[,.]/.test(full[count - 1]) ? typeSpeed * 3 : 0));
      } else if (phase === 'hold') {
        if (!loop && idx === texts.length - 1) return;   // stop on the last sentence
        phase = 'delete'; setTyping(true); step();
      } else {
        count -= 1; setN(count);
        if (count <= 0) { idx = (idx + 1) % texts.length; setI(idx); phase = 'type'; t = window.setTimeout(step, typeSpeed * 4); return; }
        t = window.setTimeout(step, deleteSpeed);
      }
    };
    t = window.setTimeout(step, initialDelay);
    return () => { alive = false; clearTimeout(t); };
  }, [active, calm, texts, typeSpeed, deleteSpeed, variableSpeed, initialDelay, pause, loop]);

  const full = texts[calm ? 0 : i] ?? '';
  const shown = calm ? full : reverse ? full.slice(full.length - n) : full.slice(0, n);
  const color = colors.length ? colors[(calm ? 0 : i) % colors.length] : undefined;
  const curColor = cursorColor === 'match' ? (colors[0] ?? 'currentColor') : cursorColor;
  const showCursor = cursor !== false && !calm && !(hideCursorWhileTyping && typing);

  return (
    <span ref={ref} className={`tt ${className}`}>
      <style>{CSS}</style>
      <span className="sr-only">{texts.join(', ')}</span>
      <span aria-hidden="true" className="tt-line">
        <span className="tt-text" style={{ color }}>{shown || '​'}</span>
        {showCursor && <span className={`tt-cursor ${typing ? 'is-typing' : ''}`} style={{ color: curColor, animationDuration: `${blinkMs}ms` }}>{cursor}</span>}
      </span>
    </span>
  );
}

const CSS = `
.tt { font: inherit; }
.tt-line { white-space: pre-wrap; }
.tt-text { transition: color .3s; }
.tt-cursor { display: inline-block; margin-left: .04em; font-weight: 300; animation: tt-blink 1s steps(1) infinite; }
.tt-cursor.is-typing { animation: none; opacity: 1; }
@keyframes tt-blink { 50% { opacity: 0; } }
`;
