import PageShell from '@/components/PageShell';
import DocsToDashboardSection from '@/components/home/DocsToDashboardLazy';
import { pageMeta } from '@/lib/seo';
import { waLink } from '@/content/site';

export const metadata = pageMeta({
  title: 'Documents to Dashboard',
  description: 'Upload your invoices, bank statements, VAT returns and certificates. We organise your paperwork into one clear compliance dashboard — so you always know where you stand.',
  path: '/documents-to-dashboard',
});

const WA = "Hello Matrix, I'd like to know more about Documents to Dashboard.";

export default function DocumentsToDashboard() {
  return (
    <PageShell consultHref="/contact#quote">
      <section aria-labelledby="d2d-hero-title" className="tile-hero text-center">
        <div className="container-x py-20">
          <p className="body-6 m-0" style={{ color: 'var(--muted)' }}>Documents to Dashboard</p>
          <h1 id="d2d-hero-title" className="tile-title mt-2 m-0">Your paperwork, organised.</h1>
          <p className="tagline mt-3 mx-auto max-w-[680px]" style={{ color: 'var(--muted)' }}>
            Invoices, bank statements, VAT returns and certificates — transformed into one clear view of your compliance.
          </p>
        </div>
      </section>

      <div className="s-white">
        <DocsToDashboardSection />
      </div>

      <section aria-labelledby="d2d-how-title" className="s-gray py-16">
        <div className="container-x">
          <h2 id="d2d-how-title" className="heading-2 grad-light reveal r-blur m-0 max-w-[680px] pb-1">How it works.</h2>
          <ol className="mt-12 grid list-none gap-6 p-0 md:grid-cols-3">
            <li className="acard card-lift reveal r-scale p-8">
              <p className="caption-3 m-0 uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Step 1</p>
              <h3 className="heading-5 mt-2 mb-0">Send your documents</h3>
              <p className="body-3 mt-3 mb-0" style={{ color: 'var(--muted)' }}>WhatsApp, email or drop off. Invoices, statements, receipts, returns — whatever you have.</p>
            </li>
            <li className="acard card-lift reveal r-scale p-8">
              <p className="caption-3 m-0 uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Step 2</p>
              <h3 className="heading-5 mt-2 mb-0">We organise and file</h3>
              <p className="body-3 mt-3 mb-0" style={{ color: 'var(--muted)' }}>Our team categorises every document and links it to the right obligation — VAT, income tax, audit, secretarial.</p>
            </li>
            <li className="acard card-lift reveal r-scale p-8">
              <p className="caption-3 m-0 uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Step 3</p>
              <h3 className="heading-5 mt-2 mb-0">You see the dashboard</h3>
              <p className="body-3 mt-3 mb-0" style={{ color: 'var(--muted)' }}>One clear compliance score, upcoming deadlines, and filed documents — always up to date.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="s-black py-16 text-center">
        <div className="container-x">
          <h2 className="heading-2 grad-dark reveal r-blur m-0 pb-1">Start with a conversation.</h2>
          <p className="title-1 mt-4 mx-auto max-w-[520px]" style={{ color: 'var(--muted)' }}>
            Tell us what documents you have. We will take it from there.
          </p>
          <div className="mt-8">
            <a className="btn btn-primary" href={waLink(WA)}>Chat on WhatsApp</a>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
