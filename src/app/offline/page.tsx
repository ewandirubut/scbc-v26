import PageShell from '@/components/PageShell';
export const metadata = { title: 'Offline', robots: { index: false } };
export default function Offline() {
  return (
    <PageShell>
      <section className="container-x mx-auto max-w-[760px] py-20 text-center">
        <h1 className="tile-title m-0">You’re offline.</h1>
        <p className="tagline mt-2">This page isn’t saved on your device yet.</p>
        <p className="mt-6">The income tax calculator still works offline: <a className="link" href="/tax-calculator">Tax calculator</a></p>
      </section>
    </PageShell>
  );
}
