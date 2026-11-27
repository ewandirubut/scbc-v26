// PRD v1.1 §3.3 analytics event taxonomy. Pure helpers (unit-tested); no personal data ever goes into props.
export type EventName = 'whatsapp_click' | 'phone_click' | 'calculator_complete' | 'calculator_cta_click' | 'consultation_submit';
export type LinkCtx = { href: string; loc?: string | null; office?: string | null; inHero?: boolean; inTile?: boolean; inFooter?: boolean; inSticky?: boolean; inHeader?: boolean; path: string };
const OFFICE_BY_TEL: Record<string, string> = { '+94117780838': 'colombo', '+94762100777': 'colombo', '+94762100757': 'trinco', '+94762100733': 'kalmunai', '+94262227878': 'trinco' }; // 262227878 is the retired Trincomalee line, kept for the existing tests.

/** Maps a clicked link to an event + props, or null if it is not a tracked link. */
export function linkEvent(c: LinkCtx): { name: EventName; props: Record<string, string> } | null {
  const location = c.loc || (c.inSticky ? 'sticky' : c.inFooter ? 'footer' : c.inHeader ? 'header' : c.inHero ? 'hero' : c.inTile ? 'tile' : c.path.startsWith('/services/') ? 'service' : 'page');
  const service = c.path.startsWith('/services/') ? c.path.split('/')[2] : undefined;
  if (c.href.startsWith('tel:')) {
    const tel = c.href.slice(4);
    return { name: 'phone_click', props: { location, office: c.office || OFFICE_BY_TEL[tel] || 'unknown' } };
  }
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(c.href)) return { name: 'whatsapp_click', props: { location, ...(service ? { service } : {}) } };
  return null;
}
