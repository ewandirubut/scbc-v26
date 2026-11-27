'use client';
import { useEffect, useState } from 'react';
import { analyticsDomain, getConsent, loadAnalytics, setConsent, track } from '@/lib/analytics';
import { linkEvent } from '@/lib/events';
import { usePathname } from 'next/navigation';
import { langFromPath, localize } from '@/i18n/config';
import { chrome } from '@/i18n/chrome';

/** Shown only when analytics is configured. Also tracks taps on tel:/wa.me links (with consent). */
export default function ConsentBanner() {
  const [show, setShow] = useState(false);
  const lang = langFromPath(usePathname());
  const c = chrome[lang];

  useEffect(() => {
    if (!analyticsDomain) return;
    const sync = () => { const c = getConsent(); setShow(c === null); if (c === 'granted') loadAnalytics(); };
    sync();
    window.addEventListener('matrix-consent', sync);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a'); if (!a) return;
      const ev = linkEvent({ href: a.getAttribute('href') || '', path: location.pathname,
        loc: a.closest<HTMLElement>('[data-loc]')?.dataset.loc, office: a.closest<HTMLElement>('[data-office]')?.dataset.office,
        inHero: !!a.closest('#top, .tile-hero'), inTile: !!a.closest('#services'), inFooter: !!a.closest('footer'),
        inSticky: !!a.closest('[aria-label="Quick contact"]'), inHeader: !!a.closest('header') });
      if (ev) track(ev.name, ev.props);
    };
    document.addEventListener('click', onClick);
    return () => { window.removeEventListener('matrix-consent', sync); document.removeEventListener('click', onClick); };
  }, []);

  if (!show) return null;
  return (
    <div role="region" aria-label={c.choices} className="safe-bottom fixed inset-x-0 bottom-[72px] z-50 px-3 md:bottom-4">
      <div className="mx-auto flex max-w-[880px] flex-col gap-3 rounded-[18px] border p-4 md:flex-row md:items-center" style={{ background: 'var(--bg)', color: 'var(--text)', borderColor: 'var(--border)' }}>
        <p className="m-0 flex-1 text-[15px]">{c.consent} <a className="link" href={localize('/privacy', lang)}>{c.privacy}</a></p>
        <div className="flex gap-3">
          <button type="button" className="btn btn-secondary" onClick={() => setConsent('denied')}>{c.decline}</button>
          <button type="button" className="btn btn-primary" onClick={() => setConsent('granted')}>{c.accept}</button>
        </div>
      </div>
    </div>
  );
}
