import PageShell from '@/components/PageShell';
import TinFinder from '@/components/TinFinder';
import TinHeroVideo from '@/components/TinHeroVideo';
import { pageMeta } from '@/lib/seo';
import { waLink } from '@/content/site';

export const metadata = pageMeta({
  title: 'TIN Number Finder – Sri Lanka',
  description: 'Find your Sri Lankan Taxpayer Identification Number (TIN). Learn where your TIN appears and register for a new one through Deo Matrix.',
  path: '/tin-finder',
});

export default function Page() {
  return (
    <PageShell consultHref="/contact?service=taxation#quote">
      {/* Hero: Apple-style rounded video tile */}
      <TinHeroVideo
        src="/videos/tin-registration.mp4"
        srcMobile="/videos/tin-registration-mobile.mp4"
        poster="/images/posters/tin-registration.webp"
        posterMobile="/images/posters/tin-registration-mobile.webp"
        eyebrow="Free tool"
        title="Find your TIN number."
        subtitle="No TIN yet? We register it for you."
        note="Your Taxpayer Identification Number is issued by the Inland Revenue Department. Every individual and business earning taxable income needs one."
        primary={{ label: 'Find my TIN', href: '#finder' }}
        secondary={{ label: 'Register for a TIN', href: '/services/tin-registration' }}
      />

      {/* Tool */}
      <section id="finder" aria-label="TIN finder tool" className="pm-shell s-gray" style={{ scrollMarginTop: 64 }}>
        <div className="tf-wide" style={{ paddingInline: 0 }}>
          <TinFinder />
        </div>
      </section>

      {/* Steps */}
      <section aria-labelledby="tin-steps" className="pm-shell">
        <div className="pm-tile s-white">
        <div className="pm-wrap">
          <p className="pm-kicker text-center">Step by step</p>
          <h2 id="tin-steps" className="tf-h2">How to get your TIN</h2>
          <p className="tf-lead">
            If you cannot find your TIN in your existing documents, follow these steps.
          </p>
          <div className="tf-grid">
            <div className="tf-card tf-step">
              <span className="tf-step-n" aria-hidden="true">1</span>
              <h3 className="tf-step-title">Check your documents</h3>
              <p className="tf-step-body">
                Look at any tax assessment notice, acknowledgement letter or previously filed return. Your TIN is printed on every document the IRD has issued to you.
              </p>
            </div>
            <div className="tf-card tf-step">
              <span className="tf-step-n" aria-hidden="true">2</span>
              <h3 className="tf-step-title">Visit IRD e-Services</h3>
              <p className="tf-step-body">
                Log in to the{' '}
                <a className="link" href="https://www.ird.gov.lk/en/eservice" target="_blank" rel="noopener noreferrer">
                  IRD e-Services portal
                </a>{' '}
                to view your TIN, file returns and manage your tax profile online.
              </p>
            </div>
            <div className="tf-card tf-step">
              <span className="tf-step-n" aria-hidden="true">3</span>
              <h3 className="tf-step-title">Contact Matrix for help</h3>
              <p className="tf-step-body">
                If you still cannot locate your TIN, our team can help you retrieve it from the IRD or register for a new one if needed.{' '}
                <a className="link" href="/services/tin-registration#form">Register for a TIN</a>.
              </p>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* CTA */}
      <section aria-labelledby="tin-help" className="pm-shell">
        <div className="pm-tile s-black text-center">
        <div className="pm-wrap">
          <p className="pm-kicker">Need a hand?</p>
          <h2 id="tin-help" className="pm-h2">Need help with your TIN?</h2>
          <p className="pm-lead">Whether you need to find an existing TIN or register for a new one, our team is ready to help.</p>
          <div className="mt-10">
            <a
              className="btn btn-primary"
              href={waLink('Hello Matrix, I need help finding my TIN number.')}
              data-loc="tin_finder"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
        </div>
      </section>
    </PageShell>
  );
}
