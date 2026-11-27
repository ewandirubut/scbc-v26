'use client';
// Client side of the translations: pages wrap their content in <I18nProvider> with the strings for that page,
// and client components read them with useT(). Without a provider (English pages) text passes through unchanged.
import { createContext, useContext, useMemo } from 'react';
import type { Lang } from './config';
import { makeT, type Dict } from './t';

const Ctx = createContext<{ lang: Lang; dict: Dict }>({ lang: 'en', dict: {} });

export function I18nProvider({ lang, dict, children }: { lang: Lang; dict: Dict; children: React.ReactNode }) {
  const value = useMemo(() => ({ lang, dict }), [lang, dict]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useT() {
  const { lang, dict } = useContext(Ctx);
  return useMemo(() => makeT(lang, dict), [lang, dict]);
}
