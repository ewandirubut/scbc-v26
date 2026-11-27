import PageShell from '@/components/PageShell';
import GuidesTabs, { type Guide } from '@/components/GuidesTabs';
import { company, services, siteUrl, waLink, matrixAuditors } from '@/content/site';
import { serviceDetails } from '@/content/service-details';
import { guideCodes, byCode, enquireHref } from '@/content/services-catalog';
import { pageMeta } from '@/lib/seo';

// The six service guides on one page (replaces /services/<slug>; old URLs 301 to /guides#<slug>).

export const metadata = pageMeta({
  title: 'Guides: company registration, accounting, tax, audit and proposals',
  description: 'Short guides to company registration, accounting, taxation, auditing, loan proposals and visa business proposals in Sri Lanka: how it works, what to bring and common questions.',
  path: '/guides',
});

const guides: Guide[] = services.map((s) => {
  const d = serviceDetails[s.slug];
  return {
    slug: s.slug, name: s.name, tagline: s.tagline, summary: s.summary,
    // TODO(verify): Matrix Auditors & Co relationship wording (PRD v1.1 §3.6).
    note: s.slug === 'auditing' ? `Statutory audits are delivered by ${matrixAuditors.name}, our sister firm.` : undefined,
    steps: d.steps, documents: d.documents, faqs: d.faqs,
    codes: (guideCodes[s.slug] ?? []).map((code) => ({ code, name: byCode(code)?.name ?? code, href: enquireHref(code) })),
    quoteHref: `/contact?service=${s.slug}`, waHref: waLink(d.whatsapp),
  };
});

export default function GuidesPage() {
  const ld = [
    ...guides.map((g) => ({ '@context': 'https://schema.org', '@type': 'Service', name: g.name, description: g.summary, serviceType: g.name,
      areaServed: 'LK', url: `${siteUrl}/guides#${g.slug}`, provider: { '@id': `${siteUrl}/#org` } })),
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: guides.flatMap((g) => g.faqs.slice(0, 3).map((f) => ({
      '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))) },
  ];

  return (
    <PageShell>
      <GuidesTabs guides={guides} intro={<>
        <p className="pm-kicker">Our services</p>
        <h1 id="guides-title" className="pm-h2 m-0" style={{ fontSize: 'clamp(48px, 7vw, 104px)' }}>Guides.</h1>
        <p className="pm-lead">Six services, each explained in a minute.</p>
      </>} />

      <section aria-labelledby="guides-help" className="pm-shell" style={{ paddingTop: 0 }}>
        <div className="pm-tile s-black text-center">
          <div className="pm-wrap">
            <p className="pm-kicker">Need a hand?</p>
            <h2 id="guides-help" className="pm-h2">Not sure which one you need?</h2>
            <p className="pm-lead">Tell us about your business and we&rsquo;ll point you to the right service.</p>
            <div className="mt-10"><a className="btn btn-primary" href={waLink('Hi Matrix, I need help choosing a service.')} data-loc="guides_help">WhatsApp us</a></div>
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </PageShell>
  );
}
