import type { MetadataRoute } from 'next';
import { siteUrl } from '@/content/site';
import { otherLocales, isReady, localize } from '@/i18n/config';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/services', '/how-it-works', '/documents-to-dashboard', '/guides',
    '/tax-calculator',
    '/about', '/contact', '/privacy', '/terms', '/tool-disclaimer'];
  const en = paths.map((p) => ({ url: `${siteUrl}${p === '/' ? '' : p}`, changeFrequency: 'monthly' as const, priority: p === '/' ? 1 : p.startsWith('/services') || p === '/tax-calculator' ? 0.8 : 0.5 }));
  // Translated pages, once a route is published in that language.
  const translated = paths.flatMap((p) => otherLocales.filter((l) => isReady(p, l)).map((l) => ({ url: `${siteUrl}${localize(p, l)}`, changeFrequency: 'monthly' as const, priority: 0.6 })));
  return [...en, ...translated];
}
