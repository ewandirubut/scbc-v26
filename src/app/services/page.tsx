import PageShell from '@/components/PageShell';
import CoverflowGallery from '@/components/gallery/CoverflowGallery';
import MeshStage from '@/components/services/MeshStage';
import { siteUrl } from '@/content/site';
import { catalog, divisions, codeSlug } from '@/content/services-catalog';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({ title: 'Our Services: 35 services in three divisions',
  description: 'Corporate Legal, Income Tax and Accounts & Assurance: company registration, tax registrations and returns, bookkeeping, audits and finance reports in Sri Lanka, each with a job code.',
  path: '/services' });

export default function ServicesIndex() {
  const ld = { '@context': 'https://schema.org', '@type': 'OfferCatalog', name: 'Matrix services', url: `${siteUrl}/services`,
    itemListElement: divisions.map((d) => ({ '@type': 'OfferCatalog', name: d.name,
      itemListElement: catalog.filter((c) => c.division === d.id).map((c) => ({ '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: c.name, identifier: c.code, description: c.description, url: `${siteUrl}/services#${codeSlug(c.code)}`, provider: { '@id': `${siteUrl}/#org` }, areaServed: 'LK' } })) })) };
  return (
    <PageShell consultHref="/contact#quote">
      <MeshStage id="svc-title" lines={[`${catalog.length} services.`, 'One connected team.']} src="/images/visuals/matrix-mesh.webp" srcMobile="/images/visuals/matrix-mesh-mobile.webp" />
      <CoverflowGallery division="corporate-legal" />
      <CoverflowGallery division="income-tax" look={{ frame: '6px', frameColor: '#1C1C1E', sideOpacity: 0.6, shadow: '0 30px 60px -20px rgba(0,0,0,.9)' }} />
      <CoverflowGallery division="accounts-assurance" look={{ spacing: 0.7, tilt: 16 }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </PageShell>
  );
}
