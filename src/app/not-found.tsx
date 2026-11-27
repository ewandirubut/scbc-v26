import PageShell from '@/components/PageShell';

export default function NotFound() {
  return (
    <PageShell>
      <div className="container-x py-32 text-center"><h1 className="tile-title">Page not found.</h1><p className="tagline">Try <a className="link" href="/services">Services</a>, <a className="link" href="/tax-calculator">Tax calculator</a> or <a className="link" href="/contact">Contact</a>.</p></div>
    </PageShell>
  );
}
