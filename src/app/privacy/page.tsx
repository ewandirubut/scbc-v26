import LegalPage from '@/components/LegalPage';
import { company, offices } from '@/content/site';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({ title: 'Privacy policy', description: 'How Deo Matrix collects, uses and protects the personal information you share through this website.', path: '/privacy' });

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" updated="Draft">
      <h2>Who we are</h2>
      <p>This website is operated by {company.legalName} (“Matrix”, “we”), {offices[0].street}, {offices[0].locality}{offices[0].postalCode ? ` ${offices[0].postalCode}` : ''}. Contact: <a className="link" href={`mailto:${company.email}`}>{company.email}</a>.</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Consultation requests:</strong> name, phone, email, the service you are interested in, business type, preferred contact method and your message.</li>
        <li><strong>WhatsApp, phone and email:</strong> whatever you choose to share when you contact us directly.</li>
        <li><strong>Analytics (only if you agree):</strong> aggregated, cookie-free visit statistics such as pages viewed, referrer, device type and country. No personal profile is built.</li>
        <li><strong>Tax calculators:</strong> figures you enter are processed in your browser and are not sent to us. A shared result link contains the figures in the link itself.</li>
      </ul>
      <h2>How we use it</h2>
      <p>Only to respond to your request, provide the services you ask for and improve this website. We do not sell your information or use it for unrelated marketing.</p>
      <h2>Who we share it with</h2>
      <p>Service providers that help us run the site and deliver messages (for example our hosting, form delivery and email providers, and, if you agree, our analytics provider), under appropriate confidentiality. We never publish client names, documents or testimonials without written consent.</p>
      <h2>How long we keep it</h2>
      {/* TODO(verify): Matrix to confirm retention period. */}
      <p>We keep enquiry details only as long as needed to handle your request and meet legal and professional record-keeping obligations.</p>
      <h2>Your choices and rights</h2>
      <p>You can ask to access, correct or delete your personal information, or withdraw consent, by emailing <a className="link" href={`mailto:${company.email}`}>{company.email}</a>. You can change your analytics choice at any time by clearing this site’s stored data in your browser.</p>
      <h2>Security</h2>
      <p>The site is served over HTTPS and forms are protected against spam. No method of transmission is completely secure, so please do not send sensitive documents through the website form.</p>
      <h2>Changes</h2>
      <p>We will post any changes on this page with a new “last updated” date.</p>
    </LegalPage>
  );
}
