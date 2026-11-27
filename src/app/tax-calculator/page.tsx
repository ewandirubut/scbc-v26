import PageShell from '@/components/PageShell';
import IncomeTaxCalculator from '@/components/IncomeTaxCalculator';
import BandLineup from '@/components/tax/BandLineup';
import { pageMeta } from '@/lib/seo';
import { waLink } from '@/content/site';

export const metadata = pageMeta({ title: 'Sri Lanka income tax calculator AY 2025/26', description: 'Work out your Sri Lankan personal income tax for 2025/26 and 2026/27: Rs. 1.8 million relief, 6% to 36% bands, monthly and annual figures with a band-by-band breakdown.', path: '/tax-calculator' });

export default function Page() {
  return (
    <PageShell consultHref="/contact?service=taxation#quote">
      {/* 1. White intro: title + band "pencil" lineup (full width) */}
      <section aria-labelledby="itc-h1" className="pm-shell">
        <div className="pm-tile s-white itc-intro">
          <div className="pm-wrap"><BandLineup titleId="itc-h1" /></div>
        </div>
      </section>

      {/* 2. Portrait hero (full width): title bottom-left, actions bottom-right */}
      <section aria-labelledby="itc-title" className="pm-shell">
        <div className="itc-hero">
          <picture>
            <source media="(max-width: 734px)" srcSet="/images/visuals/tax-portrait-mobile.webp?v=2" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="itc-hero-img" src="/images/visuals/tax-portrait.webp?v=2" alt="A Deo Matrix consultant working out income tax on a calculator" width={2400} height={1340} fetchPriority="high" />
          </picture>
          <div className="itc-hero-foot">
            <div>
              <p className="pm-kicker" style={{ color: '#0071E3', marginBottom: 6 }}>Year of assessment 2025/26</p>
              <h2 id="itc-title" className="itc-hero-title">Income tax, worked out.</h2>
            </div>
            <div className="itc-hero-cta">
              <a className="btn btn-primary" href="#calculator">Start calculating</a>
              <a className="btn btn-secondary" href={waLink('Hello Matrix, I would like help with my income tax.')} data-loc="tax_hero">Get help filing</a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Calculator: two tall cards (income / tax) inside a black tile */}
      <section id="calculator" aria-labelledby="itc-calc" className="pm-shell" style={{ scrollMarginTop: 64 }}>
        <div className="pm-tile s-black" style={{ paddingBlock: 'clamp(32px, 4.5svh, 56px)' }}>
          <div className="pm-wrap" style={{ maxWidth: 1240 }}>
            <div className="pm-head" style={{ marginBottom: 'clamp(20px, 3svh, 32px)' }}>
              <p className="pm-kicker">Income tax calculator</p>
              <h2 id="itc-calc" className="pm-h2 m-0" style={{ fontSize: 'clamp(32px, min(4vw, 6svh), 56px)' }}>Your estimate.</h2>
              {/* Rates unchanged for YA 2026/27; Budget 2027 changes (Rs. 1.95M relief, 12% band) start 1 April 2027 (YA 2027/28). */}
              <p className="m-0" style={{ marginTop: 10, fontSize: 14, lineHeight: 1.45, color: '#A1A1A6' }}>The same rates apply for 2026/27, so this works for income from 1 April 2025 to 31 March 2027. Budget 2027 changes start on 1 April 2027.</p>
            </div>
            <IncomeTaxCalculator />
          </div>
        </div>
      </section>

      {/* 3. How it is worked out: three tall cards */}
      <section aria-labelledby="itc-how" className="pm-shell s-gray">
        <h2 id="itc-how" className="sr-only">How the tax is worked out</h2>
        <ol className="itc-steps">
          <li className="itc-step reveal" style={{ background: '#fff', color: '#1D1D1F' }}>
            <span className="itc-step-n" style={{ color: '#0071E3' }}>01</span>
            <div><h3>Annual income</h3><p>A monthly figure is multiplied by 12.</p></div>
          </li>
          <li className="itc-step reveal" style={{ background: '#000', color: '#F5F5F7' }}>
            <span className="itc-step-n" style={{ color: '#2997FF' }}>02</span>
            <div><h3>Less Rs. 1.8M relief</h3><p style={{ color: '#A1A1A6' }}>Taxable income is never below zero.</p></div>
          </li>
          <li className="itc-step reveal" style={{ background: '#0071E3', color: '#fff' }}>
            <span className="itc-step-n" style={{ color: 'rgba(255,255,255,.7)' }}>03</span>
            <div><h3>Taxed in bands</h3><p style={{ color: 'rgba(255,255,255,.85)' }}>6% on the first Rs. 1M, then 18%, 24% and 30% on each next Rs. 500,000, and 36% on the rest.</p></div>
          </li>
        </ol>
        <p className="caption-5 mx-auto mt-8 mb-0 max-w-[760px] text-center" style={{ color: 'var(--muted)' }}>Estimate for a resident individual with no other reliefs, exemptions or tax credits. APIT or WHT already deducted is not subtracted. Not tax advice. <a className="link" href="/tool-disclaimer">Tool disclaimer</a></p>
      </section>

      <style>{`
        /* Sections 1 and 2 share one height: a laptop screen, within limits */
        .itc-intro, .itc-hero { height: clamp(600px, calc(100svh - var(--nav-h, 52px) - 48px), 900px); }
        .itc-intro { display: flex; align-items: center; justify-content: center; padding-block: 40px; }
        .itc-intro > .pm-wrap { width: 100%; }
        .itc-hero { position: relative; max-width: 2000px; margin: 0 auto; border-radius: 28px; overflow: clip; background: #DFE0E5;
          box-shadow: 0 1px 2px rgba(0,0,0,.03); transition: transform .55s var(--ease), box-shadow .55s var(--ease); }
        .itc-hero picture { position: absolute; inset: 0; }
        .itc-hero-img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%; display: block; }
        .itc-hero-foot { position: absolute; z-index: 1; left: 0; right: 0; bottom: 0; display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; padding: 0 clamp(28px, 4vw, 56px) clamp(28px, 4vw, 48px); }
        .itc-hero-title { margin: 0; font-size: clamp(44px, 5.2vw, 88px); line-height: 1; font-weight: 600; letter-spacing: -0.04em; color: #1D1D1F; max-width: 9ch; }
        .itc-hero-cta { display: flex; gap: 12px; flex-shrink: 0; }
        .itc-steps { list-style: none; margin: 0 auto; padding: 0; max-width: 2000px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
        .itc-step { display: flex; flex-direction: column; justify-content: space-between; gap: 40px; min-height: clamp(260px, 32svh, 340px);
          padding: clamp(28px, 3vw, 44px); border-radius: 28px; box-shadow: 0 1px 2px rgba(0,0,0,.03); transition: transform .55s var(--ease), box-shadow .55s var(--ease); }
        .itc-step-n { font-size: clamp(48px, 5vw, 80px); line-height: .9; font-weight: 600; letter-spacing: -0.05em; font-variant-numeric: tabular-nums; }
        .itc-step h3 { margin: 0; font-size: clamp(26px, 2.4vw, 40px); line-height: 1.08; font-weight: 600; letter-spacing: -0.03em; }
        .itc-step p { margin: 12px 0 0; font-size: clamp(16px, 1.3vw, 19px); line-height: 1.45; color: #6E6E73; max-width: 30ch; }
        @media (hover: hover) and (pointer: fine) {
          .itc-hero:hover, .itc-step:hover { transform: translateY(-4px); box-shadow: 0 2px 4px rgba(0,0,0,.04), 0 30px 60px -32px rgba(0,30,80,.26); }
        }
        @media (max-width: 1068px) {
          .itc-steps { grid-template-columns: 1fr; }
          .itc-step { min-height: 220px; }
        }
        @media (max-width: 734px) {
          .itc-intro, .itc-hero { height: auto; }
          .itc-intro { padding-block: 56px 40px; }
          .itc-hero { border-radius: 22px; display: flex; flex-direction: column; }
          .itc-hero picture { position: relative; aspect-ratio: 4 / 5; }
          .itc-hero-foot { position: relative; flex-direction: column; align-items: flex-start; padding: 24px 22px 28px; }
          .itc-hero-title { font-size: 44px; }
          .itc-hero-cta { flex-wrap: wrap; }
          .itc-step { border-radius: 22px; }
          .itc-steps { gap: 16px; }
        }
        @media (prefers-reduced-motion: reduce) { .itc-hero, .itc-step { transition: none; } .itc-hero:hover, .itc-step:hover { transform: none; } }
      `}</style>
    </PageShell>
  );
}
