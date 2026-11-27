// Shared copy for the "Documents to Dashboard" section (heading, caption, sample score).
export const SAMPLE_SCORE = 86; // Sample value. Not a business fact.

export function Heading() {
  return (<>
    <h2 id="d2d-title" className="tile-title m-0">Documents to Dashboard.</h2>
    <p className="tagline mx-auto mt-2 max-w-[720px]">Your paperwork, organised into one clear view of your compliance.</p>
  </>);
}
export function Caption() {
  return <p className="mx-auto mt-4 max-w-[640px] text-[13px]" style={{ color: 'var(--muted)' }}>Preview: sample score for illustration only, not client data.</p>;
}
