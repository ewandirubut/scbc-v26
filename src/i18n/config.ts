// Site languages. English lives at the root (/about); the others under a prefix (/ta/about).
// Translations are keyed by the English text itself, so a missing entry falls back to English.
// A route is published in a language only once its text is translated: see `readyRoutes`.

export const locales = ['en', 'ta', 'si', 'hi', 'de', 'fr'] as const;
export type Lang = (typeof locales)[number];
export const otherLocales = locales.filter((l) => l !== 'en') as Exclude<Lang, 'en'>[];

/** Each language's name, written in that language (what the picker shows). */
export const langNames: Record<Lang, string> = {
  en: 'English', ta: 'தமிழ்', si: 'සිංහල', hi: 'हिन्दी', de: 'Deutsch', fr: 'Français',
};
/** Open Graph locale per language. */
export const ogLocale: Record<Lang, string> = {
  en: 'en_LK', ta: 'ta_LK', si: 'si_LK', hi: 'hi_IN', de: 'de_DE', fr: 'fr_FR',
};

export const isLang = (v: string | undefined | null): v is Lang => !!v && (locales as readonly string[]).includes(v);

/** Routes translated so far, per language. Add a route here only when its page file exists under app/[lang]/. */
const ALL = otherLocales;
export const readyRoutes: Record<string, readonly Lang[]> = {
  '/': ALL,
};

export const isReady = (path: string, lang: Lang) => lang === 'en' || (readyRoutes[path] ?? []).includes(lang);

/** Language from a pathname: '/ta/contact' → 'ta', '/contact' → 'en'. */
export function langFromPath(pathname: string | null | undefined): Lang {
  const seg = (pathname ?? '/').split('/')[1];
  return isLang(seg) && seg !== 'en' ? seg : 'en';
}

/** Strip the language prefix: '/ta/contact' → '/contact', '/ta' → '/'. */
export function stripLang(pathname: string): string {
  const lang = langFromPath(pathname);
  if (lang === 'en') return pathname || '/';
  const rest = pathname.slice(lang.length + 1);
  return rest === '' ? '/' : rest;
}

/** Internal page link in `lang`. Falls back to the English page when that route is not translated yet.
 *  Leaves external links, anchors, tel:, mailto: and asset paths (anything with a file extension) alone. */
export function localize(href: string, lang: Lang): string {
  if (lang === 'en' || !href.startsWith('/') || href.startsWith('//')) return href;
  const m = href.match(/^([^?#]*)(.*)$/)!;
  const path = m[1] || '/';
  if (/\.[a-z0-9]+$/i.test(path) || path.startsWith('/_next') || path.startsWith('/api')) return href;
  if (!isReady(path, lang)) return href;
  return `/${lang}${path === '/' ? '' : path}${m[2]}`;
}

/** The same page in another language, or that language's home page when the route is not translated. */
export function switchHref(pathname: string, to: Lang): string {
  const base = stripLang(pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/');
  if (to === 'en') return base;
  return isReady(base, to) ? localize(base, to) : `/${to}`;
}
