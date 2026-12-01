import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBar from '@/components/MobileBar';
import Intro, { introScript } from '@/components/Intro';
import EchoLine from '@/components/home/EchoLine';
import WaterCarousel from '@/components/home/WaterCarousel';
import HeroStage from '@/components/home/HeroStage';
import TiltCards, { type TiltCard } from '@/components/home/TiltCards';
import { company, stats, waLink } from '@/content/site';
import { journeySteps, whyChoose } from '@/content/services-catalog';
import type { Lang } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { I18nProvider } from '@/i18n/client';
import type { T } from '@/i18n/t';

// Layout A (classic hero + sections): the offer is easy to grasp from one hero. One primary action everywhere: WhatsApp.
const verifiedStats = stats.filter((s) => s.verified && s.source && s.owner);
const WA = "Hello Matrix, I'd like to talk about my business.";
const steps = [journeySteps[0], journeySteps[1], journeySteps[5]].map((s, i) => (i === 2 ? { ...s, title: 'Delivery and support' } : s));

// Why Matrix cards: one link per point, closing card is the WhatsApp call to action.
const whyMeta: Pick<TiltCard, 'href' | 'cta'>[] = [
  { href: '/about', cta: 'Who we are' },
  { href: '/services', cta: 'All 35 services' },
  { href: '/services', cta: 'How we check' },
  { href: '/how-it-works', cta: 'How it works' },
  { href: '/about', cta: 'About Matrix' },
];
const whyCards = (t: T, L: (h: string) => string): TiltCard[] => [
  ...whyChoose.map((w, i) => ({ title: t(w.title), body: t(w.body), href: L(whyMeta[i].href), cta: t(whyMeta[i].cta) })),
  { title: t('Talk to a consultant today.'), body: t('First conversation is always free.'), href: waLink(WA), cta: t('Chat on WhatsApp'), tone: 'dark', dataLoc: 'why_card' },
];

function WaButton({ loc, label, className = 'btn btn-primary' }: { loc: string; label: string; className?: string }) {
  return (
    <a className={className} href={waLink(WA)} data-loc={loc}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 256 256" fill="currentColor"><path d="M187.58 144.84l-32-16a8 8 0 0 0-8 .5l-14.69 9.8a40.55 40.55 0 0 1-16-16l9.8-14.69a8 8 0 0 0 .5-8l-16-32A8 8 0 0 0 104 64a40 40 0 0 0-40 40 88.1 88.1 0 0 0 88 88 40 40 0 0 0 40-40 8 8 0 0 0-4.42-7.16zM152 176a72.08 72.08 0 0 1-72-72 24 24 0 0 1 19.29-23.54l11.48 23L101 118a8 8 0 0 0-.73 7.51 56.47 56.47 0 0 0 30.15 30.15A8 8 0 0 0 138 155l14.61-9.74 23 11.48A24 24 0 0 1 152 176zM128 24a104 104 0 0 0-91.82 152.88l-11.35 34.05a16 16 0 0 0 20.24 20.24l34.05-11.35A104 104 0 1 0 128 24zm0 192a87.87 87.87 0 0 1-44.06-11.81 8 8 0 0 0-6.54-.67L40 216l12.47-37.4a8 8 0 0 0-.66-6.54A88 88 0 1 1 128 216z"/></svg>
      {label}
    </a>
  );
}

export default function HomeView({ lang }: { lang: Lang }) {
  const { t, L, dict } = getT(lang, ['common', 'home']);
  return (
    <I18nProvider lang={lang} dict={dict}>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
      <Intro />
      <Header />
      <main id="main" tabIndex={-1} className="pb-16 md:pb-0">
        {/* 1. Hero: dark stage with the scroll-driven seal (v30) */}
        <HeroStage />

        {/* 2. Proof strip */}
        <section aria-label={t('Why clients choose Matrix')} className="pm-shell s-gray">
          <ul className="pm-grid pm-grid-4">
            {[
              { t: t('Since {year}', { year: company.since }), b: t('Serving Sri Lankan businesses') },
              { t: t('{n} services', { n: 35 }), b: t('Across 3 divisions') },
              { t: t('3 offices'), b: t('Mount Lavinia, Trincomalee, Kalmunai') },
              { t: t('Worldwide'), b: t('WhatsApp, email, video') },
            ].map((x) => (
              <li key={x.t} className="reveal"><div className="pm-card pm-stat"><p className="pm-title pm-title-xl">{x.t}</p><p className="pm-body">{x.b}</p></div></li>
            ))}
          </ul>
        </section>

        {/* 3. Promise: echo copies converge into the line on scroll */}
        <section aria-label={t('Our promise')} className="pm-shell">
          <div className="pm-tile s-white text-center" style={{ paddingBlock: 'clamp(120px, 20svh, 200px)' }}>
            <div className="pm-wrap"><EchoLine text={t('Your trust, our responsibility.')} /></div>
          </div>
        </section>

        {/* 4. Our services: video cards (moved below the promise, v27) */}
        <section aria-labelledby="divisions-title" className="pm-shell">
          <div className="pm-tile s-black" style={{ paddingBlock: 'clamp(40px, 6svh, 72px)' }}>
            <div className="pm-head pm-wrap reveal" style={{ marginBottom: 'clamp(8px, 2svh, 24px)' }}>
              <p className="pm-kicker">{t('What we do')}</p>
              <h2 id="divisions-title" className="pm-h2" style={{ fontSize: 'clamp(36px, min(5.2vw, 7svh), 72px)' }}>{t('Our services.')}</h2>
            </div>
            <WaterCarousel />
          </div>
        </section>

        {/* 5. Why Matrix: 3D tilt cards */}
        <section id="about" aria-labelledby="why-title" className="pm-shell">
          <div className="pm-tile s-white">
            <div className="pm-wrap">
              <div className="pm-head reveal">
                <p className="pm-kicker">{t('Why Matrix')}</p>
                <h2 id="why-title" className="pm-h2">{t('Why clients choose us.')}</h2>
              </div>
              <TiltCards items={whyCards(t, L)} />
              {verifiedStats.length > 1 && (
                <dl className="pm-grid pm-grid-4 mt-6">{verifiedStats.map((s) => <div key={s.label} className="reveal"><div className="pm-card pm-stat"><dt className="pm-eyebrow">{s.label}</dt><dd className="pm-title pm-title-xl m-0">{s.value}</dd></div></div>)}</dl>
              )}
            </div>
          </div>
        </section>

        {/* 6. How it works (3 steps) */}
        <section aria-labelledby="how-title" className="pm-shell">
          <div className="pm-tile s-black">
            <div className="pm-wrap">
              <div className="pm-head reveal">
                <p className="pm-kicker">{t('How it works')}</p>
                <h2 id="how-title" className="pm-h2">{t('Three steps. Done.')}</h2>
              </div>
              <ol className="pm-grid">
                {steps.map((s, i) => (
                  <li key={s.title} className="reveal"><article className="pm-card">
                    <span className="pm-num"><span className="sr-only">{t('Step')} </span>{i + 1}</span>
                    <h3 className="pm-title">{t(s.title)}</h3>
                    <p className="pm-body">{t(s.body.split('. ')[0].replace(/\.?$/, '.'))}</p>
                  </article></li>
                ))}
              </ol>
              <p className="mt-10 mb-0 text-center reveal"><a className="pm-more" href={L('/how-it-works')}>{t('See all six steps')}</a></p>
            </div>
          </div>
        </section>

        {/* 7. Documents to Dashboard: one wide card on the grey page, full page at /documents-to-dashboard */}
        <section aria-labelledby="d2d-teaser-title" className="pm-shell s-gray">
          <div className="reveal mx-auto max-w-[2000px]">
            <a className="pm-card pm-wide" href={L('/documents-to-dashboard')} style={{ minHeight: 'clamp(280px, 34svh, 360px)' }}>
              <div>
                <p className="pm-eyebrow">{t('Compliance at a glance')}</p>
                <h2 id="d2d-teaser-title" className="pm-title pm-title-xl">{t('Documents to Dashboard.')}</h2>
                <p className="pm-body" style={{ maxWidth: 620, fontSize: 'clamp(17px, 1.5vw, 21px)' }}>{t('Your paperwork, organised into one clear view of your compliance.')}</p>
              </div>
              <div className="pm-foot"><span className="btn btn-primary">{t('See how it works')}</span></div>
            </a>
          </div>
        </section>

        {/* 13. Final CTA (same action as the hero) */}
        <section id="contact" aria-labelledby="contact-title" className="pm-shell">
          <div className="pm-tile s-black">
            <div className="pm-wrap">
              <div className="pm-head reveal" style={{ marginBottom: 0 }}>
                <p className="pm-kicker">{t('First conversation is free')}</p>
                <h2 id="contact-title" className="pm-h2">{t('Talk to Matrix')}<br /> {t('on WhatsApp.')}</h2>
                <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
                  <WaButton loc="final_cta" label={t('Chat on WhatsApp')} />
                  {company.hotlines.map((h) => <a key={h.tel} className="link button-md inline-flex min-h-11 items-center" href={`tel:${h.tel}`}>{t('Call {number}', { number: h.label })}</a>)}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer lang={lang} />
      <MobileBar whatsapp={WA} lang={lang} />
    </I18nProvider>
  );
}
