'use client';
// Mandatory tagline reveal (skill B11): each word goes from 30% to full colour as it crosses a trigger line.
// One IntersectionObserver per word set; reduced motion shows the final colour at once.
import { useEffect, useRef } from 'react';

export default function TaglineReveal({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const words = Array.from(ref.current?.querySelectorAll<HTMLElement>('.tw') ?? []);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { words.forEach((w) => w.classList.add('on')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40% 0px' });
    words.forEach((w) => io.observe(w));
    return () => io.disconnect();
  }, []);
  let i = 0;
  return (
    <h2 ref={ref} className="heading-1 mx-auto m-0 max-w-[680px]">
      {lines.map((l, li) => (
        <span key={li} className="block">{l.split(' ').map((w) => <span key={i} className="tw" style={{ transitionDelay: `${(i++ % 4) * 40}ms` }}>{w} </span>)}</span>
      ))}
    </h2>
  );
}
