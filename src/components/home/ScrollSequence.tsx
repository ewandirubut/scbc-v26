'use client';
import { useEffect, useRef, useCallback } from 'react';

const FRAME_COUNT = 96;
const SMOOTHING = 0.12;
const ZOOM_FROM = 1.18;
const ZOOM_TO = 1;
const SHADE = { r: 20, g: 16, b: 12, top: 0.45, bottom: 0.55 };

export default function ScrollSequence({
  sectionRef,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<HTMLImageElement[]>([]);
  const cur = useRef(0);
  const target = useRef(0);
  const raf = useRef(0);
  const cssSize = useRef({ w: 0, h: 0 });

  useEffect(() => {
    const imgs: HTMLImageElement[] = [];
    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.src = `/images/frames/f${String(i).padStart(3, '0')}.jpg`;
      imgs.push(img);
    }
    frames.current = imgs;
  }, []);

  const draw = useCallback((idx: number) => {
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const img = frames.current[Math.min(idx, FRAME_COUNT - 1)];
    if (!img?.complete || !img.naturalWidth) return;

    const { w: cw, h: ch } = cssSize.current;
    const progress = idx / (FRAME_COUNT - 1);
    const zoom = ZOOM_FROM + (ZOOM_TO - ZOOM_FROM) * progress;

    const ia = img.naturalWidth / img.naturalHeight;
    const ca = cw / ch;
    let dw: number, dh: number;
    if (ia > ca) { dh = ch * zoom; dw = dh * ia; }
    else { dw = cw * zoom; dh = dw / ia; }

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);

    const g = ctx.createLinearGradient(0, 0, 0, ch);
    const { r, g: gr, b, top, bottom } = SHADE;
    g.addColorStop(0, `rgba(${r},${gr},${b},${top})`);
    g.addColorStop(0.4, `rgba(${r},${gr},${b},0.12)`);
    g.addColorStop(0.6, `rgba(${r},${gr},${b},0.12)`);
    g.addColorStop(1, `rgba(${r},${gr},${b},${bottom})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
  }, []);

  useEffect(() => {
    const c = canvas.current;
    const section = sectionRef.current;
    if (!c || !section) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      cssSize.current = { w, h };
      c.getContext('2d')?.scale(dpr, dpr);
      draw(Math.round(cur.current));
    };

    const loop = () => {
      raf.current = requestAnimationFrame(loop);
      cur.current += (target.current - cur.current) * SMOOTHING;
      draw(Math.round(cur.current));
    };

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const range = section.offsetHeight - window.innerHeight;
      if (range <= 0) return;
      const p = Math.max(0, Math.min(1, -rect.top / range));
      target.current = p * (FRAME_COUNT - 1);
    };

    resize();
    onScroll();
    raf.current = requestAnimationFrame(loop);
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf.current);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', resize);
    };
  }, [sectionRef, draw]);

  return (
    <canvas
      ref={canvas}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      aria-hidden="true"
    />
  );
}
