'use client';

import { useEffect, useRef } from 'react';
import {
  IconMessageCircle,
  IconReceipt,
  IconCircleCheck,
  IconBriefcase,
  IconShieldCheck,
  IconPackage,
} from '@tabler/icons-react';

const stepIcons = [
  IconMessageCircle,
  IconReceipt,
  IconCircleCheck,
  IconBriefcase,
  IconShieldCheck,
  IconPackage,
];

type Step = { title: string; body: string };

export default function HowItWorksTimeline({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const update = () => {
      const { top, height } = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - top) / height));
      el.style.setProperty('--tp', `${p}`);
    };
    addEventListener('scroll', update, { passive: true });
    update();
    return () => removeEventListener('scroll', update);
  }, []);

  return (
    <div ref={ref} className="hiw">
      <div className="hiw-rail" aria-hidden="true" />
      {steps.map((s, i) => {
        const Icon = stepIcons[i] || stepIcons[0];
        return (
          <article key={s.title} className="hiw-step reveal"
            style={{ '--rd': `${i * 100}ms` } as React.CSSProperties}>
            <div className="hiw-dot" aria-hidden="true"><span>{i + 1}</span></div>
            <div className="hiw-card">
              <div className="hiw-ring" aria-hidden="true"><Icon size={28} stroke={1.5} /></div>
              <h2 className="heading-5 mt-3 mb-0">
                <span className="sr-only">Step {i + 1}: </span>{s.title}
              </h2>
              <p className="body-3 mt-2 mb-0" style={{ color: 'var(--muted)' }}>{s.body}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
