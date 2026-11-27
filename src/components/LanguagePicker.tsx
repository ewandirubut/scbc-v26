'use client';
// Language picker. "list": the footer row of languages. "corner": a small fixed button (bottom-left, tablet and
// desktop) that opens the same list. "bar": a globe button inside the phone's bottom contact bar. Each link goes to the same page in that language, or to that language's home page when the page
// is not translated yet. The nav bar is left unchanged on purpose.
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { langFromPath, langNames, locales, switchHref } from '@/i18n/config';

const Globe = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
    <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
  </svg>
);

function Links({ onPick }: { onPick?: () => void }) {
  const pathname = usePathname() || '/';
  const cur = langFromPath(pathname);
  return (
    <>
      {locales.map((l) => (
        <li key={l}>
          <a className="lp-link" href={switchHref(pathname, l)} hrefLang={l} lang={l} aria-current={l === cur ? 'true' : undefined} onClick={onPick}>
            {langNames[l]}
          </a>
        </li>
      ))}
    </>
  );
}

export default function LanguagePicker({ variant = 'list' }: { variant?: 'list' | 'corner' | 'bar' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const cur = langFromPath(usePathname());

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('click', close); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  if (variant === 'list') {
    return (
      <>
        <style>{CSS}</style>
        <ul className="lp-list" aria-label="Language"><Links /></ul>
      </>
    );
  }
  return (
    <div ref={ref} className={variant === 'bar' ? 'lp-bar' : 'lp-corner'}>
      <style>{CSS}</style>
      {open && <ul className="lp-pop" aria-label="Language"><Links onPick={() => setOpen(false)} /></ul>}
      <button type="button" className="lp-btn" aria-expanded={open} aria-label={`Language: ${langNames[cur]}`} onClick={() => setOpen(!open)}>
        <Globe /><span className="lp-btn-text">{langNames[cur]}</span>
      </button>
    </div>
  );
}

const CSS = `
.lp-list { margin: 8px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 6px; }
.lp-link { display: inline-flex; align-items: center; min-height: 32px; padding: 0 12px; border-radius: 999px; background: #fff;
  color: var(--text); text-decoration: none; font-size: 13px; transition: transform .25s ease, box-shadow .25s ease; }
.lp-link:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(0,0,0,.08); }
.lp-link[aria-current] { background: #1D1D1F; color: #fff; }
.lp-corner { position: fixed; left: max(16px, env(safe-area-inset-left)); bottom: 20px; z-index: 45; }
@media (max-width: 767px) { .lp-corner { display: none; } }
.lp-bar { position: relative; display: flex; }
.lp-bar .lp-btn { height: 100%; min-height: 44px; width: 44px; padding: 0; justify-content: center; background: transparent; box-shadow: none;
  border: 1px solid var(--border, #d2d2d7); }
.lp-bar .lp-btn:hover { transform: none; box-shadow: none; }
.lp-bar .lp-pop { left: auto; right: 0; bottom: calc(100% + 10px); }
.lp-btn { display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 14px; border: 0; border-radius: 999px; cursor: pointer;
  background: rgba(255,255,255,.86); -webkit-backdrop-filter: saturate(180%) blur(20px); backdrop-filter: saturate(180%) blur(20px);
  color: #1D1D1F; font: inherit; font-size: 13px; font-weight: 500; box-shadow: 0 2px 10px rgba(0,0,0,.08);
  transition: transform .25s ease, box-shadow .25s ease; }
.lp-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(0,0,0,.12); }
.lp-btn:focus-visible, .lp-link:focus-visible { outline: 2px solid #0071E3; outline-offset: 2px; }
@media (max-width: 767px) { .lp-btn { width: 40px; padding: 0; justify-content: center; } .lp-btn-text { display: none; } }
.lp-pop { position: absolute; left: 0; bottom: 48px; margin: 0; padding: 6px; list-style: none; min-width: 168px; border-radius: 16px;
  background: #fff; box-shadow: 0 12px 36px rgba(0,0,0,.14); display: grid; gap: 2px; }
.lp-pop .lp-link { display: flex; width: 100%; min-height: 40px; border-radius: 10px; font-size: 15px; background: transparent; }
.lp-pop .lp-link:hover { transform: none; box-shadow: none; background: #F5F5F7; }
.lp-pop .lp-link[aria-current] { background: #F5F5F7; color: #0071E3; font-weight: 600; }
@media (prefers-reduced-motion: reduce) { .lp-link, .lp-btn { transition: none; } .lp-link:hover, .lp-btn:hover { transform: none; } }
`;
