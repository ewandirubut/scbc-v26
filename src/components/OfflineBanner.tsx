'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { langFromPath } from '@/i18n/config';
import { chrome } from '@/i18n/chrome';

/** PRD 2.5 edge state: offline banner. Static text, no animation. */
export default function OfflineBanner() {
  const [offline, setOffline] = useState(false);
  const lang = langFromPath(usePathname());
  useEffect(() => {
    const on = () => setOffline(!navigator.onLine);
    on(); window.addEventListener('online', on); window.addEventListener('offline', on);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', on); };
  }, []);
  if (!offline) return null;
  return (
    <div role="status" className="fixed inset-x-0 z-[60] px-4 py-2 text-center text-[14px]"
      style={{ top: 'calc(var(--nav-h) + env(safe-area-inset-top))', background: 'var(--warning)', color: '#000' }}>
      {chrome[lang].offline}
    </div>
  );
}
