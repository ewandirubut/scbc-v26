'use client';
// Section wrapper for "Documents to Dashboard". The scene is pure CSS 3D (no WebGL, no extra libraries), so it is
// cheap enough for every device; reduced motion gets the finished dashboard as a still image.
import { useEffect, useState } from 'react';
import DocsToDashboard from './DocsToDashboard';
import { Heading, Caption, SAMPLE_SCORE } from './DocsToDashboardPoster';

export default function DocsToDashboardLazy() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches); update();
    mq.addEventListener('change', update); return () => mq.removeEventListener('change', update);
  }, []);
  return (
    <section id="docs-to-dashboard" aria-labelledby="d2d-title" className="d3-section" style={{ color: 'var(--text)' }}>
      <DocsToDashboard staticView={reduced} heading={<Heading />} />
      <p className="sr-only">Illustration: paper documents (an invoice, a bank statement, a VAT return, receipts and a company certificate) are organised into a client dashboard. Sample compliance score {SAMPLE_SCORE} out of 100, for illustration only.</p>
      <div className="container-x pt-4 pb-24 text-center">
        <Caption />
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <a className="btn btn-primary" href="/contact#quote">Request a quote</a>
          <a className="btn btn-secondary" href="/services">Browse services</a>
        </div>
      </div>
    </section>
  );
}
