import type { MetadataRoute } from 'next';
import { siteUrl } from '@/content/site';
export const dynamic = 'force-static';
// Set NEXT_PUBLIC_NOINDEX=1 on staging builds to block crawlers.
export default function robots(): MetadataRoute.Robots {
  if (process.env.NEXT_PUBLIC_NOINDEX === '1') return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${siteUrl}/sitemap.xml` };
}
