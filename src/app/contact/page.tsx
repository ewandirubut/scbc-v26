import EnquiryRoute from '@/components/contact/EnquiryRoute';
import PageShell from '@/components/PageShell';
import ContactForm from '@/components/ContactForm';
import BranchLocator from '@/components/BranchLocator';
import { company, waLink, responseTime } from '@/content/site';
import { contactFaqs } from '@/content/contact-faqs';
import FaqPanel from '@/components/FaqPanel';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({ title: 'Contact and Branches',
  description: 'Contact Deo Matrix by hotline, WhatsApp or enquiry form. Head office in Mount Lavinia, branches in Trincomalee and Kalmunai.',
  path: '/contact' });

export default function Contact() {
  return (
    <PageShell consultHref="#quote">
      {/* 1. Header + four ways to reach us */}
      <section aria-labelledby="contact-title" className="pm-shell">
        <div className="pm-tile s-white" style={{ paddingBlock: 'clamp(56px, 9svh, 104px) clamp(40px, 6svh, 64px)' }}>
          <div className="pm-wrap">
            <div className="pm-head">
              <p className="pm-kicker">Contact</p>
              <h1 id="contact-title" className="pm-h2 m-0" style={{ fontSize: 'clamp(48px, 7vw, 104px)' }}>Let&rsquo;s talk.</h1>
              <p className="pm-lead">WhatsApp, a call, an email or a visit. {responseTime}.</p>
            </div>
            <ul className="co-ways">
              <li><a className="co-way co-way-wa" href={waLink("Hello Matrix, I'd like a quote.")} data-loc="contact_way">
                <span className="co-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 20.5l1.3-3.9A8.5 8.5 0 1 1 8 19.6z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-1 .9a4 4 0 0 1-2.2-2.2l.9-1-1-2z" /></svg></span>
                <span className="co-way-label">WhatsApp</span><span className="co-way-value">{company.whatsapp.label}</span><span className="pm-more">Chat now</span></a></li>
              <li><div className="co-way">
                <span className="co-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg></span>
                <span className="co-way-label">Hotline</span>
                {company.hotlines.map((h) => <a key={h.tel} className="co-way-value co-tel" href={`tel:${h.tel}`}>{h.label}</a>)}
                <span className="co-way-note">Mon – Fri, 9:00 AM – 5:00 PM</span></div></li>
              <li><a className="co-way" href={company.publicEmail ? `mailto:${company.publicEmail}` : '#quote'}>
                <span className="co-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M4 7l8 6 8-6" /></svg></span>
                <span className="co-way-label">Email</span><span className="co-way-value">{company.publicEmailLabel}</span><span className="pm-more">Write to us</span></a></li>
              <li><a className="co-way" href="#branches">
                <span className="co-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg></span>
                <span className="co-way-label">Visit us</span><span className="co-way-value">Mount Lavinia, Trincomalee, Kalmunai</span><span className="pm-more">Find a branch</span></a></li>
            </ul>
          </div>
        </div>
      </section>

      {/* 2. Enquiry: info card beside the form card */}
      <section id="quote" aria-labelledby="form-title" className="pm-shell s-gray" style={{ scrollMarginTop: 64 }}>
        <div className="co-enq">
          <div className="co-enq-info s-black">
            <div>
              <p className="pm-kicker" style={{ color: '#2997FF' }}>Send an enquiry</p>
              <h2 id="form-title" className="co-enq-title">Tell us what you need.</h2>
              <p className="co-enq-lead">Pick one of the 35 services (or &ldquo;Other&rdquo;) and your enquiry reaches the right division.</p>
            </div>
            <EnquiryRoute />
            <ul className="co-enq-points">
              <li><b>Free first conversation</b><span>No charge to talk it through.</span></li>
              <li><b>Confidential</b><span>We use your details only to answer you.</span></li>
            </ul>
          </div>
          <div className="co-enq-form s-white"><ContactForm /></div>
        </div>
      </section>

      {/* 3. Branches */}
      <section id="branches" aria-labelledby="offices-title" className="pm-shell">
        <div className="pm-tile s-white">
          <div className="pm-wrap">
            <div className="pm-head">
              <p className="pm-kicker">Our branches</p>
              <h2 id="offices-title" className="pm-h2">Find the one nearest you.</h2>
              <p className="pm-lead">Head office in Mount Lavinia, branches in Trincomalee and Kalmunai.</p>
            </div>
            <BranchLocator />
          </div>
        </div>
      </section>

      {/* 4. Questions */}
      <section id="faq" aria-labelledby="faq-title" className="pm-shell">
        <div className="pm-tile s-white">
          <div className="pm-wrap" style={{ maxWidth: 1240 }}>
            <div className="pm-head">
              <p className="pm-kicker">FAQ</p>
              <h2 id="faq-title" className="pm-h2">Questions? Answers.</h2>
            </div>
            <FaqPanel items={contactFaqs} footer={<>Still have a question? <a className="pm-more" href={waLink('Hello Matrix, I have a question.')} data-loc="contact_faq">Ask us on WhatsApp</a></>} />
          </div>
        </div>
      </section>

      <style>{`
        .co-ways { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
        .co-ways > li { display: flex; }
        .co-way { flex: 1; display: flex; flex-direction: column; gap: 4px; padding: clamp(22px, 2.4vw, 32px); border-radius: 24px; background: #F5F5F7; color: #1D1D1F; text-decoration: none;
          transition: transform .5s var(--ease), box-shadow .5s var(--ease), background .3s var(--ease); }
        .co-ico { display: grid; place-items: center; width: 52px; height: 52px; margin-bottom: 18px; border-radius: 16px; background: #fff; color: #0071E3; }
        .co-way-wa .co-ico { background: #0071E3; color: #fff; }
        .co-way-label { font-size: 15px; color: #6E6E73; }
        .co-way-value { font-size: clamp(18px, 1.5vw, 21px); font-weight: 600; letter-spacing: -0.01em; color: #1D1D1F; text-decoration: none; }
        a.co-tel:hover { color: #0071E3; }
        .co-way-note { margin-top: auto; padding-top: 14px; font-size: 14px; color: #6E6E73; }
        .co-way .pm-more { margin-top: auto; padding-top: 14px; font-size: 16px; }
        @media (hover: hover) and (pointer: fine) {
          .co-way:hover { transform: translateY(-4px); background: #fff; box-shadow: 0 0 0 1px #E8E8ED, 0 28px 56px -30px rgba(0,30,80,.28); }
          .co-way:hover .pm-more::after { transform: translateX(4px); }
        }
        .co-enq { max-width: 2000px; margin: 0 auto; display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); gap: 24px; align-items: stretch; }
        .co-enq-info { display: flex; flex-direction: column; justify-content: space-between; gap: 40px; padding: clamp(32px, 4vw, 56px); border-radius: 28px; background: #000; color: #F5F5F7; }
        .co-enq-title { margin: 0; font-size: clamp(36px, 4.2vw, 64px); line-height: 1.04; font-weight: 600; letter-spacing: -0.035em; }
        .co-enq-lead { margin: 18px 0 0; font-size: clamp(17px, 1.5vw, 21px); line-height: 1.45; color: #A1A1A6; max-width: 34ch; }
        .co-enq-points { list-style: none; margin: 0; padding: 0; display: grid; gap: 18px; }
        .co-enq-points li { display: flex; flex-direction: column; gap: 2px; padding-top: 18px; border-top: 1px solid #2C2C2E; }
        .co-enq-points b { font-size: 19px; font-weight: 600; }
        .co-enq-points span { font-size: 15px; color: #A1A1A6; }
        .co-enq-form { padding: clamp(28px, 3.4vw, 52px); border-radius: 28px; background: #fff; }
        @media (max-width: 1068px) { .co-ways { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 899px) { .co-enq { grid-template-columns: 1fr; gap: 16px; } }
        @media (max-width: 734px) {
          .co-ways { grid-template-columns: 1fr; gap: 12px; }
          .co-enq-info, .co-enq-form { border-radius: 22px; }
        }
        @media (prefers-reduced-motion: reduce) { .co-way { transition: none; } .co-way:hover { transform: none; } }
      `}</style>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: contactFaqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }) }} />
    </PageShell>
  );
}
