import PageShell from '@/components/PageShell';
import ItrApplicationForm from '@/components/ItrApplicationForm';
import { pageMeta } from '@/lib/seo';
import { company } from '@/content/site';

export const metadata = pageMeta({
  title: 'TIN Registration',
  description: 'Apply for your Taxpayer Identification Number (TIN) through Deo Matrix. We handle the submission with the Inland Revenue Department on your behalf.',
  path: '/services/tin-registration',
});

export default function TinRegistrationPage() {
  return (
    <PageShell consultHref="#form">
      <section aria-labelledby="tin-title" className="tile-hero text-center">
        <div className="container-x py-20">
          <p className="tagline m-0">Income Tax Division</p>
          <h1 id="tin-title" className="tile-title m-0 mt-2">TIN Registration</h1>
          <p className="mt-4 max-w-[600px] mx-auto" style={{ color: 'var(--muted)' }}>
            A Taxpayer Identification Number (TIN) is required for all individuals and companies earning
            taxable income in Sri Lanka. We prepare and submit your application to the Inland Revenue
            Department on your behalf.
          </p>
        </div>
      </section>

      <section className="py-12" style={{ background: 'var(--bg)' }}>
        <div className="container-x mx-auto max-w-[840px]">
          <div className="grid gap-6 md:grid-cols-3 text-center">
            {[
              { step: '01', label: 'Fill in the application', desc: 'The official registration form, online. About 10 minutes.' },
              { step: '02', label: 'Send it on WhatsApp', desc: 'Review your answers, then send them to our tax team in one message.' },
              { step: '03', label: 'IRD submission', desc: 'We submit to the Inland Revenue Department and send you the TIN.' },
            ].map((s) => (
              <div key={s.step} className="rounded-[16px] border p-6" style={{ borderColor: 'var(--border)' }}>
                <div className="text-[13px] font-semibold mb-2" style={{ color: 'var(--muted)' }}>{s.step}</div>
                <div className="font-semibold text-[17px]">{s.label}</div>
                <p className="mt-1 text-[14px] m-0" style={{ color: 'var(--muted)' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="form" aria-labelledby="form-title" className="s-gray py-16 md:py-24">
        <div className="container-x mx-auto max-w-[1120px]">
          <h2 id="form-title" className="heading-2 m-0 text-center">Apply for your TIN.</h2>
          <p className="mt-4 mb-0 text-center max-w-[680px] mx-auto text-[21px] leading-[1.38]" style={{ color: 'var(--muted)' }}>
            For individuals and sole proprietors without a TIN. Complete each part, then send the application to us on WhatsApp.
            We check every detail with you before we submit it to the IRD.
          </p>
          <div className="mt-12">
            <ItrApplicationForm />
          </div>
        </div>
      </section>

      <section className="py-14 tile-light">
        <div className="container-x mx-auto max-w-[700px] text-center">
          <h2 className="text-[22px] font-semibold m-0">Questions?</h2>
          <p className="mt-2" style={{ color: 'var(--muted)' }}>
            Our tax team is available on WhatsApp.
          </p>
          <div className="mt-4">
            <a className="btn btn-primary" href={`https://wa.me/${company.whatsapp.number}?text=${encodeURIComponent('Hello Matrix, I have a question about TIN registration.')}`}>
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
