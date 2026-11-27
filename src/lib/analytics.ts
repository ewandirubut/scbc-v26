// Consent-respecting analytics (PRD 3.3: Plausible). Nothing loads unless
// NEXT_PUBLIC_PLAUSIBLE_DOMAIN is set AND the visitor accepted in the consent banner.
export const CONSENT_KEY = 'matrix-consent'; // 'granted' | 'denied'
export const analyticsDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || '';
export const analyticsSrc = process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || 'https://plausible.io/js/script.js';

type Plausible = ((event: string, opts?: { props?: Record<string, string> }) => void) & { q?: unknown[] };
declare global { interface Window { plausible?: Plausible } }

export function getConsent(): 'granted' | 'denied' | null {
  try { const v = localStorage.getItem(CONSENT_KEY); return v === 'granted' || v === 'denied' ? v : null; } catch { return null; }
}
export function setConsent(v: 'granted' | 'denied') {
  try { localStorage.setItem(CONSENT_KEY, v); } catch { /* private mode */ }
  window.dispatchEvent(new Event('matrix-consent'));
}

export function loadAnalytics() {
  if (!analyticsDomain || typeof document === 'undefined' || document.getElementById('plausible')) return;
  window.plausible = window.plausible || (Object.assign((...a: unknown[]) => { (window.plausible!.q = window.plausible!.q || []).push(a); }, {}) as Plausible);
  const s = document.createElement('script');
  s.id = 'plausible'; s.defer = true; s.src = analyticsSrc; s.dataset.domain = analyticsDomain;
  document.head.appendChild(s);
}

/** Fire a custom event (see src/lib/events.ts for the v1.1 taxonomy). No-op without consent/config. */
export function track(event: import('./events').EventName, props?: Record<string, string>) {
  if (!analyticsDomain || getConsent() !== 'granted') return;
  window.plausible?.(event, props ? { props } : undefined);
}
