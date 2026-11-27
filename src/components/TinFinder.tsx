/* ──────────────── Info cards data ──────────────── */

const INFO_CARDS = [
  {
    title: 'Tax assessment notices',
    description: 'Your TIN appears on every tax assessment notice and acknowledgement letter issued by the Inland Revenue Department.',
    icon: (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
  },
  {
    title: 'Previous tax returns',
    description: 'If you have filed a return before, your TIN is printed on the return form and on every receipt from the IRD.',
    icon: (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
  {
    title: 'IRD e-Services portal',
    description: 'Log in to the Inland Revenue e-Services portal to view your TIN, file returns and check your tax history online.',
    icon: (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
  },
];

/* ──────────────── Component ──────────────── */

export default function TinFinder() {
  return (
    <div className="tf">
      <style>{CSS}</style>

      {/* Register CTA: one wide tile, same width as the video tile above */}
      <div className="tf-card tf-cta">
        <div className="tf-cta-copy">
          <p className="tf-eyebrow">New taxpayer</p>
          <h2 className="tf-cta-title">Don&#39;t have a TIN yet?</h2>
          <p className="tf-cta-body">
            Apply as an individual or proprietorship taxpayer. Our tax team reviews your application and sends confirmation on WhatsApp.
          </p>
        </div>
        <div className="tf-cta-side">
          <a className="btn btn-primary tf-cta-btn" href="/services/tin-registration#form" data-loc="tin_finder_register">
            Register for a TIN
          </a>
          <p className="tf-cta-meta">About 10 minutes · Reviewed by our tax team</p>
        </div>
      </div>

      {/* Where to find your TIN */}
      <div className="tf-where">
        <h2 className="tf-h2">Where to find your TIN</h2>
        <p className="tf-lead">
          Every taxpayer in Sri Lanka is assigned a Taxpayer Identification Number by the Inland Revenue Department.
          Here are the most common places it appears.
        </p>
        <div className="tf-grid">
          {INFO_CARDS.map((card) => (
            <div key={card.title} className="tf-card tf-info">
              <div className="tf-icon">{card.icon}</div>
              <h3 className="tf-info-title">{card.title}</h3>
              <p className="tf-info-body">{card.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Shared with the "How to get your TIN" cards in the page (class tf-card). */
const CSS = `
.tf-wide { max-width: 2000px; margin: 0 auto; padding: 0 30px; }
@media (max-width: 734px) { .tf-wide { padding: 0 16px; } }

/* ── Card base + hover depth ── */
.tf-card {
  position: relative; isolation: isolate; overflow: hidden;
  border-radius: 28px; background: var(--surface, #fff); color: var(--text);
  border: 1px solid color-mix(in srgb, var(--border) 55%, transparent);
  box-shadow: 0 1px 2px rgba(0,0,0,.04);
  transition: transform .5s var(--ease), box-shadow .5s var(--ease), border-color .4s var(--ease);
}
@media (hover: hover) {
  .tf-card:hover {
    transform: translateY(-6px);
    border-color: color-mix(in srgb, var(--action) 28%, var(--border));
    box-shadow: 0 2px 4px rgba(0,0,0,.04), 0 28px 56px -24px rgba(0,40,100,.28);
  }
  .tf-card:hover .tf-icon { transform: translateY(-3px) scale(1.06); box-shadow: 0 12px 28px -10px color-mix(in srgb, var(--action) 55%, transparent); }
  .tf-card:hover .tf-step-n { background: var(--action); color: #fff; transform: scale(1.06); }
}

.tf-eyebrow { margin: 0 0 8px; font-size: 17px; font-weight: 600; color: var(--action); }

/* ── CTA tile ── */
.tf-cta { display: flex; align-items: center; justify-content: space-between; gap: 40px; padding: 64px 72px; min-height: 300px; }
.tf-eyebrow { margin: 0 0 8px; font-size: 17px; font-weight: 600; color: var(--action); }
.tf-cta-title { margin: 0; font-size: clamp(34px, 4vw, 56px); line-height: 1.05; font-weight: 600; letter-spacing: -0.03em; }
.tf-cta-body { margin: 16px 0 0; max-width: 620px; font-size: clamp(17px, 1.5vw, 21px); line-height: 1.45; color: var(--muted); }
.tf-cta-side { display: flex; flex-direction: column; align-items: flex-end; gap: 14px; flex-shrink: 0; }
.tf-cta-btn { min-height: 52px; padding: 0 30px; font-size: 18px; }
.tf-cta-meta { margin: 0; font-size: 14px; color: var(--muted); }

/* ── Where to find ── */
.tf-where { margin-top: 96px; }
.tf-h2 { margin: 0; text-align: center; font-size: clamp(34px, 4vw, 56px); line-height: 1.05; font-weight: 600; letter-spacing: -0.03em; }
.tf-lead { margin: 16px auto 0; max-width: 720px; text-align: center; font-size: clamp(17px, 1.5vw, 21px); line-height: 1.45; color: var(--muted); }
.tf-grid { margin-top: 48px; display: grid; gap: 24px; grid-template-columns: repeat(3, minmax(0, 1fr)); }
.tf-info { display: flex; flex-direction: column; padding: 52px 44px 48px; min-height: 360px; }
.tf-icon {
  display: grid; place-items: center; width: 72px; height: 72px; border-radius: 22px;
  background: color-mix(in srgb, var(--action) 10%, var(--surface, #fff)); color: var(--action);
  transition: transform .5s var(--ease), box-shadow .5s var(--ease);
}
.tf-info-title { margin: 32px 0 0; font-size: clamp(22px, 1.8vw, 28px); line-height: 1.15; font-weight: 600; letter-spacing: -0.02em; }
.tf-info-body { margin: 12px 0 0; font-size: 17px; line-height: 1.55; color: var(--muted); }

/* ── Steps cards (page) ── */
.tf-step { padding: 48px 44px; min-height: 300px; }
.tf-step-n {
  display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%;
  background: color-mix(in srgb, var(--action) 12%, transparent); color: var(--action);
  font-size: 17px; font-weight: 600; transition: background .4s var(--ease), color .4s var(--ease), transform .4s var(--ease);
}
.tf-step-title { margin: 28px 0 0; font-size: clamp(22px, 1.8vw, 28px); line-height: 1.15; font-weight: 600; letter-spacing: -0.02em; }
.tf-step-body { margin: 12px 0 0; font-size: 17px; line-height: 1.55; color: var(--muted); }

@media (max-width: 1068px) {
  .tf-cta { padding: 52px 48px; }
  .tf-info, .tf-step { padding: 40px 32px; }
}
@media (max-width: 899px) {
  .tf-cta { flex-direction: column; align-items: flex-start; padding: 40px 28px; min-height: 0; gap: 28px; }
  .tf-cta-side { align-items: flex-start; }
  .tf-grid { grid-template-columns: 1fr; }
  .tf-info, .tf-step { min-height: 0; padding: 36px 28px; }
  .tf-where { margin-top: 72px; }
}
@media (prefers-reduced-motion: reduce) {
  .tf-card, .tf-icon, .tf-step-n { transition: none; }
  .tf-card:hover { transform: none; }
}
`;
