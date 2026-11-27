import { localize, type Lang } from './config';

export type Dict = Record<string, string>;
export type Vars = Record<string, string | number>;

/** Translate English text. `{name}` placeholders are filled from `vars`. Missing entries fall back to English. */
export function makeT(lang: Lang, dict: Dict) {
  const t = (en: string, vars?: Vars) => {
    const s = (lang === 'en' ? en : dict[en]) || en;
    return vars ? s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`)) : s;
  };
  const L = (href: string) => localize(href, lang);
  return { t, L, lang };
}
export type T = ReturnType<typeof makeT>['t'];
