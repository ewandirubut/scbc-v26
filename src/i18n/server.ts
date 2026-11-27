// Server-only: loads the translation files. Import this from pages and server components, never from a
// 'use client' file (it would ship every language to the browser). Client components use useT() instead.
import type { Lang } from './config';
import { makeT, type Dict } from './t';
import ta from './messages/ta.json';
import si from './messages/si.json';
import hi from './messages/hi.json';
import de from './messages/de.json';
import fr from './messages/fr.json';

export type Namespace = 'common' | 'home';
type Messages = Partial<Record<Namespace, Dict>>;
const all: Record<Exclude<Lang, 'en'>, Messages> = { ta, si, hi, de, fr };

/** The strings for the given namespaces, merged. English → empty (text is the key). */
export function getDict(lang: Lang, namespaces: Namespace[]): Dict {
  if (lang === 'en') return {};
  const m = all[lang];
  return Object.assign({}, ...namespaces.map((n) => m[n] ?? {}));
}

export function getT(lang: Lang, namespaces: Namespace[]) {
  const dict = getDict(lang, namespaces);
  return { ...makeT(lang, dict), dict };
}
