'use client';
// "Documents to Dashboard" (v18): realistic CSS-3D scene, no WebGL / gsap / lenis.
// A tall wrapper with a sticky stage; page scroll drives progress p ∈ [0,1]:
//   0.00–0.30  five paper documents drift in from depth (perspective, soft shadows, paper gradients)
//   0.25–0.50  they settle into a neat, slightly fanned stack
//   0.45–0.80  a glass dashboard rises in 3D; each sheet folds down and files into its "Documents" list
//   0.70–1.00  score ring fills, bars grow, counters tick up
// Reduced motion (or static=true): the finished dashboard is shown with no movement.
import React, { useEffect, useRef, useState } from 'react';
import { SAMPLE_SCORE } from './DocsToDashboardPoster';

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => 1 - Math.pow(1 - clamp01(t), 3); // easeOutCubic
const ease2 = (t: number) => { t = clamp01(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

type Doc = { id: string; title: string; sub: string; kind: 'invoice' | 'statement' | 'receipt' | 'cert' | 'form'; accent: string;
  from: [number, number, number, number, number]; // x%, y%, z px, rotY, rotZ
};
const DOCS: Doc[] = [
  { id: 'inv', title: 'Tax Invoice', sub: 'INV-0142', kind: 'invoice', accent: '#0071E3', from: [-62, -34, -420, 28, -14] },
  { id: 'bank', title: 'Bank Statement', sub: 'Nov 2026', kind: 'statement', accent: '#1A8F4C', from: [58, -40, -520, -32, 12] },
  { id: 'vat', title: 'VAT Return', sub: 'Q3 · 2026', kind: 'form', accent: '#B26A00', from: [-58, 30, -300, 24, 9] },
  { id: 'rcpt', title: 'Receipts', sub: '12 items', kind: 'receipt', accent: '#6E6E73', from: [62, 34, -360, -26, -10] },
  { id: 'cert', title: 'Form 1 Certificate', sub: 'PV 00247823', kind: 'cert', accent: '#8A6D1F', from: [4, -62, -620, 8, 4] },
];
const N = DOCS.length;
const BARS = [42, 58, 51, 66, 72, 64, 81, 86];

// v20: `heading` is rendered inside the pinned stage, above the 3D scene, so the animation always plays directly below it
// and the heading can never be scrolled away / covered while the section is pinned.
export default function DocsToDashboard({ staticView = false, heading }: { staticView?: boolean; heading?: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const sheets = useRef<(HTMLDivElement | null)[]>([]);
  const dash = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(staticView ? 1 : 0);

  useEffect(() => {
    if (staticView) return;
    const el = wrap.current; if (!el) return;
    let raf = 0, cur = 0, target = 0, running = false;
    const read = () => { const r = el.getBoundingClientRect(); const total = r.height - innerHeight; target = clamp01(total > 0 ? -r.top / total : 1); };
    const apply = (v: number) => {
      // sheets
      sheets.current.forEach((s, i) => { if (!s) return;
        const d = DOCS[i];
        const inP = ease(seg(v, 0.02 + i * 0.03, 0.32 + i * 0.02));
        const stackP = ease2(seg(v, 0.26, 0.5));
        const fileP = ease2(seg(v, 0.5 + i * 0.045, 0.66 + i * 0.045));
        const t = performance.now() / 1000;
        const float = (1 - stackP) * Math.sin(t * 0.8 + i * 1.3) * 6;
        // scattered → stacked (fanned) → filed into list row i
        const [fx, fy, fz, fry, frz] = d.from;
        const sx = (i - (N - 1) / 2) * 2.2, sy = -6 - i * 1.2, sz = 40 + i * 6, sry = -6, srz = (i - 2) * 2.4;
        const lx = 24, ly = -2 + i * 8.6, lz = 30;
        const x = lerp(lerp(fx * 1.6, fx * 0.62, inP), sx, stackP), y = lerp(lerp(fy * 1.6, fy * 0.62, inP), sy, stackP) + float;
        const z = lerp(lerp(fz - 400, fz * 0.3, inP), sz, stackP);
        const X = lerp(x, lx, fileP), Y = lerp(y, ly, fileP), Z = lerp(z, lz, fileP);
        const rx = lerp(lerp(18, 10, inP), 6, stackP), rxF = lerp(rx, 72, fileP);
        const ry = lerp(lerp(fry * 1.2, fry * .5, inP), sry, stackP), rz = lerp(lerp(frz * 1.3, frz * .6, inP), srz, stackP);
        const sc = lerp(1, 0.32, fileP);
        s.style.transform = `translate3d(-50%,-50%,0) translate3d(${X}%, ${Y}%, ${Z}px) rotateX(${rxF}deg) rotateY(${lerp(ry, 0, fileP)}deg) rotateZ(${lerp(rz, 0, fileP)}deg) scale(${sc})`;
        s.style.opacity = String(Math.min(inP * 1.4, 1) * (1 - ease(seg(fileP, 0.7, 1))));
        s.style.setProperty('--sh', String(1 - fileP));
      });
      const dP = ease(seg(v, 0.42, 0.72));
      if (dash.current) {
        dash.current.style.transform = `translate3d(-50%,-50%,0) translateY(${lerp(16, 0, dP)}%) translateZ(${lerp(-260, 0, dP)}px) rotateX(${lerp(34, 12, dP)}deg)`;
        dash.current.style.opacity = String(dP);
      }
      if (scene.current) scene.current.style.transform = `rotateX(${lerp(10, 4, v)}deg) rotateY(${lerp(-6, 0, v)}deg)`;
      setP((o) => (Math.abs(o - v) < 0.004 ? o : v));
    };
    const tick = () => {
      cur += (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.0005) cur = target;
      apply(cur);
      const floating = cur < 0.5 && cur > 0; // keep the gentle float alive while sheets hover
      if (cur !== target || (floating && running)) raf = requestAnimationFrame(tick); else raf = 0;
    };
    const kick = () => { read(); if (!raf) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) kick(); }, { rootMargin: '10% 0px' });
    io.observe(el);
    addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick);
    read(); cur = target; apply(cur);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('scroll', kick); removeEventListener('resize', kick); };
  }, [staticView]);

  const fill = ease(seg(p, 0.7, 0.95));
  const score = Math.round(fill * SAMPLE_SCORE);
  const filed = DOCS.filter((_, i) => p >= 0.6 + i * 0.045).length;
  const R = 44, C = 2 * Math.PI * R;

  const stage = (
    <div className="d3-stage" aria-hidden="true">
      <div className="d3-glow" />
      <div ref={scene} className="d3-scene" style={staticView ? { transform: 'rotateX(4deg)' } : undefined}>
        <div className="d3-floor" />
        {/* Dashboard (glass) */}
        <div ref={dash} className="d3-dash" style={staticView ? { opacity: 1, transform: 'translate3d(-50%,-50%,0) rotateX(12deg)' } : { opacity: 0 }}>
          <div className="d3-dash-bar"><span /><span /><span /><b>Acme Trading (Pvt) Ltd — Compliance Dashboard</b><em>Live</em></div>
          <div className="d3-dash-body"><div className="d3-dash-grid">
            <div className="d3-panel d3-score">
              <small>Compliance score</small>
              <svg viewBox="0 0 100 100"><defs><linearGradient id="d3g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#34C77B" /><stop offset="1" stopColor="#1A8F4C" /></linearGradient></defs>
                <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(15,23,42,.08)" strokeWidth="8" />
                <circle cx="50" cy="50" r={R} fill="none" stroke="url(#d3g)" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - (fill * SAMPLE_SCORE) / 100)} transform="rotate(-90 50 50)" />
                <text x="50" y="55" textAnchor="middle" fontSize="22" fontWeight="700" fill="#1D1D1F">{score}</text>
                <text x="50" y="68" textAnchor="middle" fontSize="8" fontWeight="500" fill="#86868B">/ 100</text></svg>
            </div>
            <div className="d3-panel d3-kpis">
              <div><small>Active filings</small><strong>{Math.round(fill * 3)}</strong></div>
              <div><small>Next deadline</small><strong>{Math.round(lerp(30, 12, fill))}<i> days</i></strong></div>
              <div><small>Documents on file</small><strong>{43 + filed}</strong></div>
            </div>
            <div className="d3-panel d3-chart">
              <small>Filings on time · 8 months</small>
              <div className="d3-bars">{BARS.map((b, i) => <span key={i} style={{ height: `${b * ease(seg(p, 0.66 + i * 0.02, 0.9 + i * 0.01))}%` }} />)}</div>
            </div>
            <div className="d3-panel d3-docs">
              <small>Documents</small>
              <ul>{DOCS.map((d, i) => <li key={d.id} className={i < filed ? 'on' : ''}><span style={{ background: d.accent }} />{d.title}<em>{i < filed ? 'Filed' : '…'}</em></li>)}</ul>
            </div>
          </div></div>
        </div>
        {/* Paper sheets */}
        {!staticView && DOCS.map((d, i) => (
          <div key={d.id} ref={(n) => { sheets.current[i] = n; }} className={`d3-sheet d3-${d.kind}`} style={{ opacity: 0, ['--ac' as string]: d.accent, zIndex: 10 + i }}>
            <div className="d3-paper">
              <div className="d3-paper-stripe" />
              <header><b>{d.title}</b><i>{d.sub}</i></header>
              <Lines kind={d.kind} />
              {d.kind === 'cert' && <span className="d3-seal" />}
              {d.kind === 'invoice' && <span className="d3-stamp">PAID</span>}
            </div>
          </div>))}
      </div>
    </div>
  );

  if (staticView) return <div className="d3-static">{heading && <div className="d3-head container-x">{heading}</div>}{stage}</div>;
  return (
    <div ref={wrap} className="d3-wrap">
      <div className="d3-sticky">{heading && <div className="d3-head container-x">{heading}</div>}{stage}</div>
    </div>
  );
}

function Lines({ kind }: { kind: Doc['kind'] }) {
  if (kind === 'statement') return (
    <div className="d3-table">
      {[{ w: 68, neg: false }, { w: 50, neg: true }, { w: 82, neg: false }, { w: 44, neg: true }, { w: 60, neg: false }, { w: 74, neg: false }, { w: 52, neg: true }]
        .map(({ w, neg }, i) => <p key={i}><span style={{ width: `${w * 0.48}%` }} /><span className={neg ? 'neg' : ''} /></p>)}
    </div>
  );
  if (kind === 'receipt') return (
    <div className="d3-lines">
      {[65, 82, 48, 72, 58, 76].map((w, i) => <p key={i}><span style={{ width: `${w}%` }} /><span style={{ width: '18%' }} /></p>)}
      <p className="tot"><span /></p>
    </div>
  );
  if (kind === 'form') return (
    <div className="d3-form">
      {[0, 1, 2, 3, 4].map((i) => <p key={i}><span /><span /></p>)}
      <div className="d3-sign" />
    </div>
  );
  if (kind === 'cert') return (
    <div className="d3-lines d3-center">
      {[82, 66, 74, 58, 44].map((w, i) => <p key={i}><span style={{ width: `${w}%` }} /></p>)}
    </div>
  );
  // invoice
  return (
    <div className="d3-lines">
      {[88, 70, 80, 60].map((w, i) => <p key={i}><span style={{ width: `${w}%` }} /><span style={{ width: '22%' }} /></p>)}
      <div className="d3-table">
        {[{ w: 50 }, { w: 44 }, { w: 56 }].map(({ w }, i) => <p key={i}><span style={{ width: `${w}%` }} /><span /></p>)}
      </div>
      <p className="tot"><span /></p>
    </div>
  );
}
