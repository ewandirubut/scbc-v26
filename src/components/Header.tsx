'use client';
import { useEffect, useRef, useState } from 'react';
import { Wordmark } from './Logo';
import { replayIntro, REPLAY_KEY } from './Intro';
import { primaryNav as nav, type NavItem } from '@/lib/nav';
import { waLink } from '@/content/site';
import { useT } from '@/i18n/client';
import { stripLang } from '@/i18n/config';

export { Wordmark };

function Dropdown({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const { t, L } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  return (
    <li
      ref={ref}
      className="mn-dd"
      onMouseEnter={() => { clearTimeout(timer.current); setOpen(true); }}
      onMouseLeave={() => { timer.current = setTimeout(() => setOpen(false), 200); }}
    >
      <div className="mn-dd-trigger">
        <a className="mn-link" href={L(item.href)} onClick={() => setOpen(false)}>{t(item.label)}</a>
        <button
          type="button"
          className="mn-dd-chevron-btn"
          aria-expanded={open}
          aria-haspopup="true"
          aria-label={t(open ? 'Close {name} menu' : 'Open {name} menu', { name: t(item.label) })}
          onClick={() => setOpen(!open)}
        >
          <svg className="mn-chevron" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true">
            <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      {open && (
        <ul className="mn-dd-menu" role="menu">
          {item.children!.map((child) => (
            <li key={child.href} role="none">
              <a
                role="menuitem"
                className="mn-dd-item"
                href={L(child.href)}
                onClick={() => { setOpen(false); onNavigate(); }}
              >
                {t(child.label)}
              </a>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export default function Header() {
  const { t, L } = useT();
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState('');
  const [mobileDD, setMobileDD] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { setPath(stripLang(location.pathname.replace(/\/$/, '') || '/')); }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const cur = (h: string) => (path === h || (h !== '/' && h !== '#' && path.startsWith(h + '/')) ? 'page' : undefined);

  const wa = waLink("Hello Matrix, I'd like to talk about my business.");
  const home = (e: React.MouseEvent) => { if (stripLang(location.pathname.replace(/\/$/, '') || '/') === '/') { e.preventDefault(); scrollTo({ top: 0 }); replayIntro(); } else { try { sessionStorage.setItem(REPLAY_KEY, '1'); } catch {} } };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 text-center" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 8px)' }} suppressHydrationWarning>
      <nav aria-label={t('Primary')} className={`mn-bar mx-auto ${open ? 'mn-open' : ''}`}>
        <div className="mn-row">
          <ul className="mn-group mn-desktop">
            <li><a href={L('/')} onClick={home} aria-label={t('Deo Matrix home')} aria-current={cur('/')} className="mn-link mn-logo-link"><Wordmark size={18} /></a></li>
            {nav.map((n) =>
              n.children ? (
                <Dropdown key={n.label} item={n} onNavigate={() => {}} />
              ) : (
                <li key={n.href}><a className="mn-link" aria-current={cur(n.href)} href={L(n.href)}>{t(n.label)}</a></li>
              )
            )}
          </ul>
          {/* Mobile: logo + hamburger */}
          <a href={L('/')} onClick={home} aria-label={t('Deo Matrix home')} className="mn-logo mn-mobile-only"><Wordmark size={18} /></a>
          <button ref={btn} type="button" className="mn-icon" aria-expanded={open} aria-controls="menu-sheet" aria-label={t(open ? 'Close menu' : 'Open menu')} onClick={() => setOpen(!open)}>
            <span aria-hidden="true" style={{ transform: `rotate(${open ? 135 : 0}deg)` }} />
            <span aria-hidden="true" style={{ transform: `rotate(${open ? 225 : 90}deg)` }} />
          </button>
        </div>
        <div id="menu-sheet" className="mn-sheet" hidden={!open}>
          <ul className="mn-group mn-col">
            {[{ href: '/', label: 'Home' } as NavItem, ...nav].map((n, i) =>
              n.children ? (
                <li key={n.label} className="menu-item" style={{ transitionDelay: open ? `${Math.min(i * 50, 350)}ms` : '0ms' }}>
                  <button
                    type="button"
                    className="mn-link mn-mobile-dd-btn"
                    aria-expanded={mobileDD}
                    onClick={() => setMobileDD(!mobileDD)}
                  >
                    {t(n.label)}
                    <svg className="mn-chevron" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true" style={{ transform: mobileDD ? 'rotate(180deg)' : 'none' }}>
                      <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  {mobileDD && (
                    <ul className="mn-mobile-dd-list">
                      {n.children.map((child) => (
                        <li key={child.href}>
                          <a className="mn-link mn-mobile-dd-item" href={L(child.href)} onClick={() => setOpen(false)}>{t(child.label)}</a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={n.href} className="menu-item" style={{ transitionDelay: open ? `${Math.min(i * 50, 350)}ms` : '0ms' }}>
                  <a tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} aria-current={cur(n.href)} className="mn-link" href={L(n.href)}>{t(n.label)}</a>
                </li>
              )
            )}
          </ul>
          <a tabIndex={open ? 0 : -1} className="mn-cta mn-cta-full" href={wa} data-loc="menu">{t('WhatsApp us')}</a>
        </div>
      </nav>
    </header>
  );
}
