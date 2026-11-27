// Services page hero: Apple HomePod–style close-up of a woven "matrix" dome on black.
// The weave is made of interlocking chain links, a nod to the Deo Matrix chain-link mark.
// Motion (CSS only, no JS): on load the two headline lines fade up and brighten, then the dome rises into place.
// As the hero scrolls away, the dome drifts down and zooms slightly (scroll timeline, where supported).
// Reduced motion: static.

type Props = { id: string; lines: string[]; src: string; srcMobile: string };

export default function MeshStage({ id, lines, src, srcMobile }: Props) {
  return (
    <section aria-labelledby={id} className="ms s-black">
      <style>{CSS}</style>
      <h1 id={id} className="ms-copy">
        {lines.map((l, i) => <span key={l} className="ms-line" style={{ '--i': i } as React.CSSProperties}>{l}</span>)}
      </h1>
      <div className="ms-art" aria-hidden="true">
        <picture>
          <source media="(max-width: 734px)" srcSet={srcMobile} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ms-img" src={src} alt="" width={2400} height={774} loading="eager" fetchPriority="high" decoding="async" />
        </picture>
      </div>
    </section>
  );
}

const CSS = `
.ms { position: relative; overflow: hidden; background: #000; display: flex; flex-direction: column;
  min-height: calc(100svh - var(--nav-h, 52px)); padding: clamp(72px, 10vh, 120px) 0 0; animation: none !important; }
.ms-copy { position: relative; z-index: 2; max-width: 1100px; margin: 0 auto; padding: 0 30px; text-align: center; font-weight: 600; }
.ms-line { display: block; font-size: clamp(40px, 5.6vw, 84px); line-height: 1.08; letter-spacing: -0.035em; color: #F5F5F7; text-wrap: balance; }
.ms-line + .ms-line { margin-top: clamp(20px, 3.2vw, 48px); color: #86868B; }

.ms-art { position: relative; margin-top: auto; padding-top: clamp(24px, 5vw, 64px); width: 100%; }
.ms-art picture { display: block; position: relative; aspect-ratio: 2400 / 774; }
.ms-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 0%; transform-origin: 50% 0%; }
/* Fade the bottom into the next section's black. */
.ms-art::after { content: ''; position: absolute; inset: auto 0 0 0; height: 30%; background: linear-gradient(180deg, rgba(0,0,0,0), #000); pointer-events: none; }

@media (prefers-reduced-motion: no-preference) {
  .ms-line { animation: ms-in 1.1s cubic-bezier(.22,1,.36,1) both; animation-delay: calc(.15s + var(--i) * .25s); }
  @keyframes ms-in { from { opacity: 0; transform: translateY(24px); filter: blur(6px); } }
  .ms-img { animation: ms-rise 1.8s cubic-bezier(.22,1,.36,1) .35s both; }
  @keyframes ms-rise { from { opacity: 0; transform: translateY(18%) scale(1.12); } }
  @supports (animation-timeline: view()) {
    .ms-art picture { animation: ms-away linear both; animation-timeline: view(); animation-range: exit 0% exit 100%; }
    @keyframes ms-away { to { transform: translateY(12%) scale(1.08); opacity: .4; } }
  }
}

@media (max-width: 734px) {
  .ms { min-height: 0; padding-top: 72px; }
  .ms-copy { padding: 0 16px; }
  .ms-art picture { aspect-ratio: 4 / 3; }
}
`;
