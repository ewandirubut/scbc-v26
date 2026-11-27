import PageShell from './PageShell';

export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <PageShell>
      <article className="container-x mx-auto max-w-[760px] py-16 legal">
        <h1 className="tile-title m-0">{title}</h1>
        <p className="mt-2 text-[14px]" style={{ color: 'var(--muted)' }}>Last updated: {updated}</p>
        <div role="note" className="mt-6 rounded-xl p-4 text-[15px]" style={{ background: 'color-mix(in srgb, var(--warning) 14%, transparent)' }}>
          {/* TODO(verify): PRD 3.5 requires counsel to confirm obligations under Sri Lanka's Personal Data Protection Act before launch. */}
          Draft pending legal review. This page will be finalised before launch.
        </div>
        {children}
      </article>
    </PageShell>
  );
}
