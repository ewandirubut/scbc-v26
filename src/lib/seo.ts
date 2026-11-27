import type { Metadata } from 'next';
import { company, offices, siteUrl, sameAs } from '@/content/site';
import { isReady, locales, localize, ogLocale, type Lang } from '@/i18n/config';

/** hreflang alternates: every language this route is published in, plus x-default (English). */
export function langAlternates(path: string, lang: Lang = 'en') {
  const languages: Record<string, string> = { 'x-default': path };
  for (const l of locales) if (isReady(path, l)) languages[l] = localize(path, l);
  return { canonical: localize(path, lang), languages };
}

/** Per-page metadata with canonical URL, hreflang alternates and Open Graph (PRD 3.5). */
export function pageMeta({ title, description, path, lang = 'en' }: { title: string; description: string; path: string; lang?: Lang }): Metadata {
  const url = localize(path, lang);
  return {
    title, description, alternates: langAlternates(path, lang),
    openGraph: { title, description, url, siteName: company.brand, type: 'website', locale: ogLocale[lang],
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Deo Matrix logo' }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
  };
}

/** Three AccountingService/ProfessionalService (LocalBusiness subtypes) records, one per office (FR-5), plus the organisation. */
export function businessJsonLd() {
  const org = { '@context': 'https://schema.org', '@type': 'Organization', '@id': `${siteUrl}/#org`, name: company.brand,
    legalName: company.legalName, url: `${siteUrl}/`, ...(company.publicEmail ? { email: company.publicEmail } : {}), logo: `${siteUrl}/icon-512.png`, foundingDate: company.since,
    slogan: company.tagline, telephone: company.hotlines.map((h) => h.tel),
    identifier: { '@type': 'PropertyValue', propertyID: 'Registrar of Companies, Sri Lanka', value: company.registrationNo },
    parentOrganization: { '@type': 'Organization', name: company.group }, // TODO(verify): Deo Matrix Group Holdings link
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Matrix services', url: `${siteUrl}/services` }, ...(sameAs.length ? { sameAs } : {}) };
  const locs = offices.map((o) => ({
    '@context': 'https://schema.org', '@type': ['AccountingService', 'ProfessionalService'], '@id': `${siteUrl}/#${o.id}`,
    name: `${company.brand}: ${o.name}`, legalName: company.legalName, parentOrganization: { '@id': `${siteUrl}/#org` },
    url: `${siteUrl}/`, image: `${siteUrl}/og-image.png`, logo: `${siteUrl}/icon-512.png`, ...(company.publicEmail ? { email: company.publicEmail } : {}),
    telephone: o.phones.find((p) => p.tel)?.tel, areaServed: 'LK', hasMap: o.mapUrl,
    address: { '@type': 'PostalAddress', streetAddress: o.street, addressLocality: o.locality, ...(o.postalCode ? { postalCode: o.postalCode } : {}), addressCountry: 'LK' },
    ...(o.opens && o.closes ? { openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: o.days, opens: o.opens, closes: o.closes }] } : {}),
    // TODO(verify): geo is emitted only once real map-pin coordinates are set in site.ts; postcode only once confirmed.
    ...(o.geo ? { geo: { '@type': 'GeoCoordinates', latitude: o.geo.latitude, longitude: o.geo.longitude } } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  }));
  return [org, ...locs];
}
