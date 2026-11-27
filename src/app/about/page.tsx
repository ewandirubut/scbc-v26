import PageShell from '@/components/PageShell';
import { LogoMark } from '@/components/Logo';
import { company, stats, waLink, groupFirms, focusAreas, responseTime } from '@/content/site';
import FirmCards from '@/components/about/FirmCards';
import { divisions, servicesIn, divisionHref, whyChoose } from '@/content/services-catalog';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({ title: 'About Deo Matrix',
  description: 'Deo Matrix (Pvt) Ltd: company registration, taxation, accounting, audit and compliance under one roof. Part of Deo Matrix Group Holdings, serving clients since 2018 from Mount Lavinia, Trincomalee and Kalmunai.',
  path: '/about' });

const verifiedStats = stats.filter((s) => s.verified && s.source && s.owner);

export default function About() {
  return (
    <PageShell>
      <section aria-labelledby="about-title" className="tile-hero text-center">
        <div className="pm-wrap pm-narrow py-24 md:py-32">
          <LogoMark size={64} className="mx-auto mb-8 block text-[#F5F5F7]" />
          <h1 id="about-title" className="pm-h2 m-0" style={{ fontSize: 'clamp(48px, 7vw, 96px)' }}>About Matrix.</h1>
          <p className="pm-lead">{company.promise}</p>
        </div>
      </section>

      {/* Content draft 18 Nov 2026. TODO(verify): "since 2018" and the Deo Matrix Group Holdings link are on the draft's confirm list. */}
      <section aria-labelledby="story" className="s-white pm-sec">
        <div className="pm-wrap">
          <div className="pm-head reveal">
            <p className="pm-kicker">Who we are</p>
            <h2 id="story" className="pm-h2">Business support, under one roof.</h2>
            <p className="pm-lead">{company.legalName} is a Sri Lankan business consultancy offering company registration, taxation, accounting, audit and compliance services. We are part of {company.group} and have served clients since {company.since}.</p>
          </div>
          <ul className="pm-grid">
            <li className="reveal"><article className="pm-card">
              <p className="pm-eyebrow">Our promise</p>
              <h3 className="pm-title">{company.promise}</h3>
              <p className="pm-body">Accounting, audit, tax and advisory professionals working to structured processes. Every job is checked by a senior reviewer before it reaches you.</p>
            </article></li>
            <li className="reveal"><article className="pm-card">
              <p className="pm-eyebrow">Locations</p>
              <h3 className="pm-title">Mount Lavinia, Trincomalee and Kalmunai.</h3>
              <p className="pm-body">Head office in Mount Lavinia, branches in Trincomalee and Kalmunai, and island-wide consultation for business and legal support.</p>
              <div className="pm-foot"><a className="pm-more" href="/contact#branches">Find a branch</a></div>
            </article></li>
            <li className="reveal"><article className="pm-card">
              <p className="pm-eyebrow">Company registration</p>
              <h3 className="pm-title">{company.registrationNo}</h3>
              <p className="pm-body">A registered private limited company, serving clients since {company.since}.</p>
            </article></li>
          </ul>
          {verifiedStats.length > 1 && (
            <dl className="pm-grid mt-6">
              {verifiedStats.map((s) => <div key={s.label} className="reveal"><div className="pm-card" style={{ minHeight: 0 }}><dt className="pm-eyebrow">{s.label}</dt><dd className="pm-title-xl m-0 font-semibold">{s.value}</dd></div></div>)}
            </dl>
          )}
        </div>
      </section>

      <section id="why-matrix" aria-labelledby="why-title" className="s-black pm-sec">
        <div className="pm-wrap">
          <div className="pm-head reveal">
            <p className="pm-kicker">Why Matrix</p>
            <h2 id="why-title" className="pm-h2">Why clients choose us.</h2>
          </div>
          <ol className="pm-grid">
            {whyChoose.map((w, i) => (
              <li key={w.title} className="reveal"><article className="pm-card">
                <span className="pm-num" aria-hidden="true">{i + 1}</span>
                <h3 className="pm-title">{w.title}</h3>
                <p className="pm-body">{w.body}</p>
              </article></li>
            ))}
            <li className="reveal"><a className="pm-card pm-accent-card" href={waLink("Hello Matrix, I'd like to talk to a consultant.")} data-loc="about_why_cta">
              <p className="pm-eyebrow">Free first conversation</p>
              <h3 className="pm-title">Talk to a consultant today.</h3>
              <p className="pm-body">Tell us what you need and we will point you to the right service.</p>
              <div className="pm-foot"><span className="pm-more">Chat on WhatsApp</span></div>
            </a></li>
          </ol>
        </div>
      </section>

      <section aria-labelledby="what-we-do" className="s-white pm-sec">
        <div className="pm-wrap">
          <div className="pm-head reveal">
            <p className="pm-kicker">What we do</p>
            <h2 id="what-we-do" className="pm-h2">Three divisions. One team.</h2>
          </div>
          <ul className="pm-grid">
            {divisions.map((d) => (
              <li key={d.id} className="reveal"><a className="pm-card" href={divisionHref(d.id)}>
                <p className="pm-eyebrow">{servicesIn(d.id).length} services</p>
                <h3 className="pm-title pm-title-xl">{d.shortName}</h3>
                <p className="pm-body">{d.card}</p>
                <div className="pm-foot"><span className="pm-more">Explore {d.shortName}</span></div>
              </a></li>
            ))}
          </ul>
        </div>
      </section>

      <section id="our-firms" aria-labelledby="firms-title" className="s-gray pm-sec">
        <FirmCards firms={groupFirms} focus={focusAreas} />
      </section>

      <section aria-labelledby="team" className="s-white pm-sec">
        <div className="pm-wrap">
          {/* TODO(verify): management, qualifications and memberships pending from Matrix (FR-11). The draft says: no staff names. */}
          <div className="reveal"><div className="pm-card pm-wide pm-hover">
            <div>
              <p className="pm-eyebrow">Team and credentials</p>
              <h2 id="team" className="pm-title pm-title-xl">Qualified people. Checked work.</h2>
              <p className="pm-body" style={{ maxWidth: 620 }}>Professional memberships and credentials will be published here once confirmed.</p>
            </div>
            <div className="pm-foot">
              <a className="btn btn-primary" href={waLink("Hello Matrix, I'd like to discuss my business needs.")}>Chat on WhatsApp</a>
              <p className="pm-meta">{responseTime}</p>
            </div>
          </div></div>
        </div>
      </section>
    </PageShell>
  );
}
