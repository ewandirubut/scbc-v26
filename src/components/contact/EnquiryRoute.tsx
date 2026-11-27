'use client';
// Contact page motion graphic: "your enquiry reaches the right division", shown rather than told.
// One source node branches to the three divisions; light pulses run along each route. When the visitor picks a
// service in the form (#f-service), its division's route lights up and the others dim. "Other" lights all three.
// Pure SVG + CSS, no video. Reduced motion: no pulses, the highlight still changes.
import { useEffect, useState } from 'react';
import { catalog, codeSlug, divisions, type DivisionId } from '@/content/services-catalog';

const SLUG_TO_DIVISION = new Map(catalog.map((c) => [codeSlug(c.code), c.division]));
const NAME_BY_SLUG = new Map(catalog.map((c) => [codeSlug(c.code), `${c.code} · ${c.name}`]));

// Source node at (44,130); division pills on the right at three heights.
const ROWS: { id: DivisionId; y: number }[] = [
  { id: 'corporate-legal', y: 40 }, { id: 'income-tax', y: 130 }, { id: 'accounts-assurance', y: 220 },
];
const PILL_X = 236;
const route = (y: number) => `M70 130 C 150 130, 150 ${y}, ${PILL_X} ${y}`;

export default function EnquiryRoute() {
  const [slug, setSlug] = useState('');

  useEffect(() => {
    const read = () => setSlug((document.getElementById('f-service') as HTMLSelectElement | null)?.value ?? '');
    const onChange = (e: Event) => { if ((e.target as HTMLElement)?.id === 'f-service') read(); };
    const t = window.setTimeout(read, 400); // ?service= preselects the field after mount
    document.addEventListener('change', onChange);
    return () => { clearTimeout(t); document.removeEventListener('change', onChange); };
  }, []);

  const target = SLUG_TO_DIVISION.get(slug) ?? null;
  const other = slug !== '' && !target;
  const lit = (id: DivisionId) => (target ? target === id : other);
  const caption = target
    ? <>{NAME_BY_SLUG.get(slug)} <span className="er-arrow">goes to</span> {divisions.find((d) => d.id === target)!.shortName}</>
    : other ? <>We read it and route it to the right team.</> : <>Pick a service. Watch where it goes.</>;

  return (
    <figure className={`er ${slug ? 'is-set' : ''}`} aria-hidden="true">
      <style>{CSS}</style>
      <svg viewBox="0 0 440 260" className="er-svg">
        <defs>
          <linearGradient id="er-comet" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#2997FF" stopOpacity="0" />
            <stop offset="1" stopColor="#7CC4FF" />
          </linearGradient>
        </defs>
        {ROWS.map((r, i) => (
          <g key={r.id} className={`er-route ${lit(r.id) ? 'is-lit' : ''}`}>
            <path d={route(r.y)} className="er-line" />
            <path d={route(r.y)} className="er-comet" style={{ animationDelay: `${i * 0.9}s` }} key={`${r.id}-${slug}`} />
          </g>
        ))}
        <g className="er-src">
          <circle cx="44" cy="130" r="26" className="er-src-ring" />
          <circle cx="44" cy="130" r="26" className="er-src-pulse" />
          {/* envelope */}
          <path d="M33 122h22v16H33zM33 122l11 9 11-9" className="er-env" />
        </g>
        {ROWS.map((r) => {
          const d = divisions.find((x) => x.id === r.id)!;
          return (
            <g key={r.id} className={`er-pill ${lit(r.id) ? 'is-lit' : ''}`}>
              <rect x={PILL_X} y={r.y - 19} width="196" height="38" rx="19" />
              <text x={PILL_X + 98} y={r.y + 5} textAnchor="middle">{d.shortName}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="er-cap" key={slug}>{caption}</figcaption>
    </figure>
  );
}

const CSS = `
.er { margin: 0; width: 100%; max-width: 460px; align-self: center; }
.er-svg { display: block; width: 100%; height: auto; overflow: visible; font-family: inherit; }
.er-line { fill: none; stroke: #2C2C2E; stroke-width: 1.5; transition: stroke .5s; }
.er-comet { fill: none; stroke: url(#er-comet); stroke-width: 2.5; stroke-linecap: round;
  stroke-dasharray: 46 400; stroke-dashoffset: 46; animation: er-run 2.7s cubic-bezier(.45,0,.2,1) infinite; }
@keyframes er-run { 0% { stroke-dashoffset: 46; opacity: 0; } 8% { opacity: 1; } 70% { stroke-dashoffset: -230; opacity: 1; } 78%, 100% { stroke-dashoffset: -230; opacity: 0; } }
.er.is-set .er-route .er-comet { animation-duration: 1.6s; animation-delay: 0s !important; }
.er.is-set .er-route:not(.is-lit) .er-comet { animation: none; opacity: 0; }
.er-route.is-lit .er-line { stroke: #2997FF; }

.er-src-ring { fill: #1C1C1E; stroke: #3A3A3C; stroke-width: 1.5; }
.er-src-pulse { fill: none; stroke: #2997FF; stroke-width: 1.5; transform-origin: 44px 130px; animation: er-pulse 2.7s ease-out infinite; }
@keyframes er-pulse { 0% { transform: scale(1); opacity: .7; } 100% { transform: scale(1.7); opacity: 0; } }
.er-env { fill: none; stroke: #F5F5F7; stroke-width: 1.6; stroke-linejoin: round; }

.er-pill rect { fill: #1C1C1E; stroke: #3A3A3C; stroke-width: 1; transition: fill .45s, stroke .45s; }
.er-pill text { fill: #A1A1A6; font-size: 15px; font-weight: 600; letter-spacing: -0.01em; transition: fill .45s; }
.er-pill.is-lit rect { fill: #0071E3; stroke: #2997FF; }
.er-pill.is-lit text { fill: #fff; }
.er.is-set .er-pill:not(.is-lit) { opacity: .45; transition: opacity .45s; }

.er-cap { margin-top: 18px; min-height: 2.6em; font-size: 15px; line-height: 1.35; color: #A1A1A6; text-align: center; animation: er-fade .5s ease both; }
.er.is-set .er-cap { color: #F5F5F7; }
.er-arrow { color: #2997FF; }
@keyframes er-fade { from { opacity: 0; transform: translateY(6px); } }

@media (prefers-reduced-motion: reduce) {
  .er-comet, .er-src-pulse { animation: none; opacity: 0; }
  .er-cap { animation: none; }
}
`;
