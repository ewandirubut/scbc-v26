import PageShell from '@/components/PageShell';
import HowItWorksTimeline from '@/components/HowItWorksTimeline';
import CurvedTheatre from '@/components/hiw/CurvedTheatre';
import TypeText from '@/components/TypeText';
import { journeySteps } from '@/content/services-catalog';
import { waLink, siteUrl } from '@/content/site';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({ title: 'How It Works',
  description: 'From first enquiry to final delivery, six steps: enquire, quote, confirm, we get to work, quality review, delivery and support.',
  path: '/how-it-works' });

export default function HowItWorks() {
  const ld = { '@context': 'https://schema.org', '@type': 'HowTo', name: 'How working with Matrix works', url: `${siteUrl}/how-it-works`,
    step: journeySteps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.body })) };
  return (
    <PageShell consultHref="/contact#quote">
      <section aria-labelledby="hiw-title" className="pm-shell">
        <div className="pm-tile s-white text-center" style={{ paddingBlock: 'clamp(64px, 11svh, 120px)' }}>
          <div className="pm-wrap pm-narrow">
            <p className="pm-kicker">How it works</p>
            <h1 id="hiw-title" className="pm-h2 m-0" style={{ fontSize: 'clamp(48px, 7vw, 104px)' }}>Six steps to done.</h1>
            <p className="pm-lead">From first enquiry to final delivery. One team, one clear path.</p>
          </div>
        </div>
      </section>

      {/* 2. Full-screen curved theatre playing the six-step film */}
      <CurvedTheatre src="/videos/how-it-works.mp4" poster="/images/posters/how-it-works.webp" steps={journeySteps} seg={3.2}
        kicker="Watch it work" title="From first message to final file." />

      {/* 3. The six steps, in detail */}
      <section aria-labelledby="hiw-steps" className="pm-shell">
        <div className="pm-tile s-white">
          <div className="pm-wrap">
            <div className="pm-head reveal">
              <p className="pm-kicker">Step by step</p>
              <h2 id="hiw-steps" className="pm-h2">What happens, and when.</h2>
            </div>
            <HowItWorksTimeline steps={journeySteps} />
          </div>
        </div>
      </section>

      {/* 4. Dashboard */}
      <section aria-labelledby="dashboard-title" className="pm-shell s-gray">
        <div className="mx-auto max-w-[2000px]">
          <div className="pm-head reveal" style={{ marginTop: 'clamp(24px, 4svh, 48px)' }}>
            <p className="pm-kicker">Your Dashboard</p>
            <h2 id="dashboard-title" className="pm-h2">Every document, one clear view.</h2>
            <p className="pm-lead">Every document you submit flows into one view of your compliance status.</p>
          </div>
          <ol className="pm-grid">
            <li className="reveal"><article className="pm-card"><span className="pm-num">1</span><h3 className="pm-title">Upload</h3><p className="pm-body">Send us your documents by WhatsApp, email or the form.</p></article></li>
            <li className="reveal"><article className="pm-card"><span className="pm-num">2</span><h3 className="pm-title">Organise</h3><p className="pm-body">We sort, verify and file every document against your engagement.</p></article></li>
            <li className="reveal"><article className="pm-card"><span className="pm-num">3</span><h3 className="pm-title">Track</h3><p className="pm-body">See your progress from submission to delivery in one place.</p></article></li>
          </ol>
          <p className="mt-8 mb-0 text-center reveal"><a className="pm-more" href="/documents-to-dashboard">See the full Documents to Dashboard flow</a></p>
        </div>
      </section>

      {/* 5. Ready to start: typewriter */}
      <section aria-labelledby="hiw-ready" className="pm-shell">
        <div className="pm-tile s-black text-center" style={{ paddingBlock: 'clamp(72px, 12svh, 140px)' }}>
          <div className="pm-wrap">
            <p className="pm-kicker">Ready to start?</p>
            <h2 id="hiw-ready" className="hiw-type">
              We take care of<br />
              <TypeText
                texts={['your tax return.', 'company registration.', 'your audit.', 'bookkeeping.', 'VAT registration.']}
                colors={['#2997FF', '#7CC4FF', '#AF52DE', '#5AC8FA', '#BF5AF2']}
                cursor="|" cursorColor="#F5F5F7" typeSpeed={65} deleteSpeed={30} pause={1700} />
            </h2>
            <p className="pm-lead">Pick your service and get in touch. First conversation is free.</p>
            <div className="mt-10"><a className="btn btn-primary" href={waLink("Hello Matrix, I'd like a quote.")} data-loc="hiw_ready">Chat on WhatsApp</a></div>
          </div>
        </div>
        <style>{`.hiw-type { margin: 0; font-size: clamp(40px, 6vw, 96px); line-height: 1.06; font-weight: 600; letter-spacing: -0.04em; min-height: 2.2em; }`}</style>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </PageShell>
  );
}
