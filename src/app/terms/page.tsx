import LegalPage from '@/components/LegalPage';
import { company } from '@/content/site';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({ title: 'Terms of use', description: 'Terms for using the Deo Matrix website operated by Deo Matrix (Pvt) Ltd.', path: '/terms' });

export default function Terms() {
  return (
    <LegalPage title="Terms of use" updated="Draft">
      <h2>About these terms</h2>
      <p>By using this website you agree to these terms. The website is operated by {company.legalName}.</p>
      <h2>Information only</h2>
      <p>Content on this site is general information and is not professional, legal, tax or financial advice for your situation. An engagement with Matrix begins only when we agree its scope and terms with you in writing.</p>
      <h2>Tax tools</h2>
      <p>Calculators give estimates only. See the <a className="link" href="/tool-disclaimer">tool disclaimer</a>.</p>
      <h2>No guarantees of outcomes</h2>
      <p>Decisions on registrations, loans, visas and tax matters are made by the relevant authorities and institutions. We do not guarantee any outcome.</p>
      <h2>Intellectual property</h2>
      <p>The Deo Matrix name, logo, text, illustrations and design of this site belong to {company.legalName} unless stated otherwise and may not be reused without permission.</p>
      <h2>Links</h2>
      <p>Links to other sites (for example the Inland Revenue Department or Google Maps) are provided for convenience. We are not responsible for their content.</p>
      <h2>Liability</h2>
      <p>To the extent permitted by law, we are not liable for loss arising from reliance on general website content or tool estimates.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of Sri Lanka.</p>
      <h2>Contact</h2>
      <p><a className="link" href={`mailto:${company.email}`}>{company.email}</a></p>
    </LegalPage>
  );
}
