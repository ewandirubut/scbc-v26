'use client';
// Shared scroll reveal: one IntersectionObserver per route.
// Auto-tags below-fold elements with .reveal and sections with .s-reveal for flowing entrance.
// Reduced motion: everything shown at once (see CSS). No libs.
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
const AUTO = 'main section > .container-x > *, main section > div > h2, main .card, main .acard, main .hcard, main article > *';
const SECTION_SEL = 'main > section, main > div > section';
export default function Reveal() {
  const path = usePathname();
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Section-level entrance: tag sections below fold
    document.querySelectorAll<HTMLElement>(SECTION_SEL).forEach((s) => {
      if (s.id === 'top' || s.closest('.no-reveal')) return;
      if (s.getBoundingClientRect().top > innerHeight * 0.7) s.classList.add('s-reveal');
    });

    // Element-level reveals
    document.querySelectorAll<HTMLElement>(AUTO).forEach((e) => {
      if (e.closest('#job-codes, .no-reveal, .hero-zoom') || (e.closest('.reveal') && e.closest('.reveal') !== e)) return;
      if (!e.matches('.card, .acard, .hcard') && e.querySelector('.reveal')) return;
      if (e.getBoundingClientRect().top > innerHeight * 0.92) e.classList.add('reveal');
    });

    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.in)'));
    const secs = Array.from(document.querySelectorAll<HTMLElement>('.s-reveal:not(.s-in)'));

    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('in'));
      secs.forEach((s) => s.classList.add('s-in'));
      return;
    }

    // stagger: position among revealed siblings (cap so long lists never feel slow)
    els.forEach((e) => { const sib = e.parentElement ? Array.from(e.parentElement.children).filter((c) => c.classList.contains('reveal')) : [];
      const i = sib.indexOf(e); if (i > 0 && !e.style.getPropertyValue('--rd')) e.style.setProperty('--rd', `${Math.min(i, 5) * 70}ms`); });

    const show = (t: HTMLElement) => { t.classList.add('in'); io.unobserve(t); setTimeout(() => t.style.removeProperty('--rd'), 1200); };
    const showSec = (t: HTMLElement) => { t.classList.add('s-in'); sio.unobserve(t); };

    // Section observer: triggers earlier (wider rootMargin) for flowing entrance
    const sio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting || e.boundingClientRect.bottom <= 0) showSec(e.target as HTMLElement);
    }), { rootMargin: '0px 0px -4% 0px', threshold: 0 });
    secs.forEach((s) => sio.observe(s));

    // Element observer
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting || e.boundingClientRect.bottom <= 0) show(e.target as HTMLElement); }), { rootMargin: '0px 0px 15% 0px', threshold: 0 });
    els.forEach((e) => io.observe(e));

    let raf = 0;
    const sweep = () => {
      raf = 0;
      document.querySelectorAll<HTMLElement>('.reveal:not(.in)').forEach((e) => { if (e.getBoundingClientRect().top < innerHeight) show(e); });
      document.querySelectorAll<HTMLElement>('.s-reveal:not(.s-in)').forEach((s) => { if (s.getBoundingClientRect().top < innerHeight) showSec(s); });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(sweep); };
    addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); sio.disconnect(); cancelAnimationFrame(raf); removeEventListener('scroll', onScroll); };
  }, [path]);
  return null;
}
