'use client';
import { useEffect, useRef } from 'react';
import { company } from '@/content/site';
import ScrollSequence from './ScrollSequence';
import { useT } from '@/i18n/client';

export default function SkylineHero() {
  const { t } = useT();
  const sectionRef = useRef<HTMLElement>(null);
  const asideRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const observe = (el: HTMLElement | null, delay: number) => {
      if (!el) return;
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            setTimeout(() => el.classList.add('sky-entered'), delay);
            io.disconnect();
          }
        },
        { threshold: 0.2 },
      );
      io.observe(el);
      return io;
    };

    const io1 = observe(asideRef.current, 200);
    const io2 = observe(metaRef.current, 200);
    return () => { io1?.disconnect(); io2?.disconnect(); };
  }, []);

  return (
    <section ref={sectionRef} id="top" aria-labelledby="hero-title" className="sky-hero">
      <div className="sky-stage">
        <ScrollSequence sectionRef={sectionRef} />

        <div className="sky-content">
          <div className="sky-top-row">
            <div className="sky-intro">
              <h1 id="hero-title" className="sky-heading">{t('Who we are')}</h1>
              <p className="sky-desc">
                {t('{name} is a Sri Lankan business consultancy offering company registration, taxation, accounting, audit and compliance services under one roof.', { name: company.legalName })}{' '}
                {t('We are part of {group} and have served clients since {year}.', { group: company.group, year: company.since })}
              </p>
              <p className="sky-promise">{t(company.promise)}</p>
            </div>

            <div ref={asideRef} className="sky-aside sky-reveal">
              <p>{t('Our team of accounting, audit, tax and business advisory professionals works to structured processes, so every assignment is accurate, compliant with the law and delivered on time. Every job is checked by a senior reviewer before it reaches you.')}</p>
              <p>{t('Locations: Head office in Mount Lavinia, with branches in Trincomalee and Kalmunai, and island-wide consultation for business and legal support.')}</p>
            </div>
          </div>

          <div className="sky-bottom">
            <div className="sky-wordmark" aria-label={company.brand}>DEO MATRIX</div>

            <div ref={metaRef} className="sky-meta sky-reveal">
              <span>{t('Company registration no: {no}', { no: company.registrationNo })}</span>
              <span className="sky-meta-mid">
                <span className="sky-hint-track"><span className="sky-hint-bar" /></span>
                {t(company.promise)}
              </span>
              <span>{t('Established {year}', { year: company.since })}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
