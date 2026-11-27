// Lead delivery (FR-3, PRD v1.1 §2.5). The site is a static export, so the form posts to an external endpoint chosen by env vars:
//   NEXT_PUBLIC_FORM_PROVIDER = 'web3forms' | 'formspree' | 'custom'  (default 'custom' when an endpoint is set)
//   NEXT_PUBLIC_FORM_ENDPOINT = POST URL (optional for web3forms: defaults to https://api.web3forms.com/submit)
//   NEXT_PUBLIC_WEB3FORMS_KEY = Web3Forms public access key (web3forms only)
//   NEXT_PUBLIC_LEAD_WEBHOOK  = optional backup store (Make/Zapier/Google Sheet webhook) for the web3forms/formspree providers.
//                               With 'custom', dual-write happens server-side in functions/api/consultation.ts instead.
// No provider configured → the form falls back to a prefilled mailto: to info@deomatrix.com.
// Kept free of browser/React imports so it can be unit-tested with node --test.
export type Provider = 'web3forms' | 'formspree' | 'custom' | 'mailto';
export type LeadInput = {
  firstName: string; lastName: string; email: string; phone: string; companyName?: string; service: string; preferredLanguage?: string;
  message: string; consent: boolean; website?: string; turnstileToken?: string;
};
export type LeadConfig = { provider: Provider; endpoint: string; web3formsKey?: string; webhook?: string };

/** Local 07XXXXXXXX / 7XXXXXXXX / 0094… / +94 with spaces or dashes → +94XXXXXXXXX. Anything else is returned trimmed. */
export function normalisePhone(raw: string) {
  const s = String(raw ?? '').replace(/[\s\-().]/g, '');
  if (/^\+94\d{9}$/.test(s)) return s;
  if (/^0094\d{9}$/.test(s)) return '+' + s.slice(2);
  if (/^94\d{9}$/.test(s)) return '+' + s;
  if (/^0\d{9}$/.test(s)) return '+94' + s.slice(1);
  if (/^[1-9]\d{8}$/.test(s)) return '+94' + s;
  return String(raw ?? '').trim();
}

export function resolveConfig(env: Record<string, string | undefined>): LeadConfig {
  const endpoint = (env.NEXT_PUBLIC_FORM_ENDPOINT || env.NEXT_PUBLIC_CONSULT_ENDPOINT || '').trim();
  const webhook = (env.NEXT_PUBLIC_LEAD_WEBHOOK || '').trim() || undefined;
  const p = (env.NEXT_PUBLIC_FORM_PROVIDER || '').trim().toLowerCase();
  if (p === 'web3forms' && env.NEXT_PUBLIC_WEB3FORMS_KEY) return { provider: 'web3forms', endpoint: endpoint || 'https://api.web3forms.com/submit', web3formsKey: env.NEXT_PUBLIC_WEB3FORMS_KEY, webhook };
  if (p === 'formspree' && endpoint) return { provider: 'formspree', endpoint, webhook };
  if ((p === 'custom' || p === '') && endpoint) return { provider: 'custom', endpoint };
  return { provider: 'mailto', endpoint: '' };
}

export const fullName = (d: Pick<LeadInput, 'firstName' | 'lastName'>) => `${d.firstName} ${d.lastName}`.trim();
export function subjectFor(serviceName: string) { return `Consultation request: ${serviceName}`; }

export function plainBody(d: LeadInput, serviceName: string) {
  return `Name: ${fullName(d)}\nEmail: ${d.email}\nPhone: ${d.phone}\nCompany: ${d.companyName || '-'}\nService: ${serviceName}\nPreferred language: ${d.preferredLanguage || '-'}\n\n${d.message}`;
}

/** Builds the JSON body for the configured provider. The honeypot is never forwarded as data. */
export function buildPayload(cfg: LeadConfig, d: LeadInput, serviceName: string, page: string): Record<string, unknown> {
  const base = { firstName: d.firstName, lastName: d.lastName, name: fullName(d), email: d.email, phone: d.phone,
    companyName: d.companyName ?? '', service: serviceName, serviceSlug: d.service, preferredLanguage: d.preferredLanguage ?? '', message: d.message, page };
  if (cfg.provider === 'web3forms') return { access_key: cfg.web3formsKey, subject: subjectFor(serviceName), from_name: 'Deo Matrix website', replyto: d.email, botcheck: '', ...base };
  if (cfg.provider === 'formspree') return { _subject: subjectFor(serviceName), _replyto: d.email, ...base };
  return { ...base, consent: d.consent, turnstileToken: d.turnstileToken ?? '' };
}

export function mailtoHref(to: string, d: LeadInput, serviceName: string) {
  return `mailto:${to}?subject=${encodeURIComponent(subjectFor(serviceName))}&body=${encodeURIComponent(plainBody(d, serviceName))}`;
}
