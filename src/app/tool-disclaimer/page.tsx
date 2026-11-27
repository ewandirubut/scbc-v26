import LegalPage from '@/components/LegalPage';
import { rates } from '@/content/rates';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({ title: 'Tax tool disclaimer', description: 'Limits and assumptions of the Deo Matrix income tax, APIT and VAT calculators.', path: '/tool-disclaimer' });

export default function ToolDisclaimer() {
  return (
    <LegalPage title="Tax tool disclaimer" updated="Draft">
      <h2>Estimates, not advice</h2>
      <p>The income tax, APIT and VAT calculators on this site give estimates based on rates published by the Inland Revenue Department (IRD). They are not tax advice and do not replace a review of your circumstances by a qualified professional.</p>
      <h2>Rates used</h2>
      <p>Rates are loaded from a versioned file (version {String(rates.version)}) with their source and effective dates. Rates can change with each Budget or IRD notice; always check the effective date shown next to a result.</p>
      <h2>What the tools do not cover</h2>
      <ul>
        <li>Exemptions, reliefs, deductions or special rates beyond those stated in each tool.</li>
        <li>Foreign-source income (other than the simple 15% cap for foreign-currency service export income), special business categories, penalties and interest.</li>
        <li>Your filing obligations or deadlines.</li>
      </ul>
      <h2>Your data</h2>
      <p>Figures you enter are processed in your browser and are not sent to Matrix.</p>
      <h2>Get it checked</h2>
      <p>Want an accountant to verify a result? <a className="link" href="/contact?service=taxation">Request a review</a>.</p>
    </LegalPage>
  );
}
