// Server-side lead pipeline (PRD v1.1 §2.5), shared by functions/api/*.ts and unit tests. No runtime-specific imports.
// Order: validate → write to store (must succeed = "accepted") → email Matrix → auto-confirm submitter → mark emailed.
// If either email fails the lead stays "pending" in the store and functions/api/lead-retry.ts re-sends it.
export type Lead = { id: string; createdAt: string; firstName: string; lastName: string; email: string; phone: string;
  companyName: string; service: string; preferredLanguage?: string; message: string; page: string; status: 'pending' | 'emailed'; internalSent: boolean; confirmSent: boolean };
export type Store = { put(l: Lead): Promise<void>; update(id: string, patch: Partial<Lead>): Promise<void>; pending(limit: number): Promise<Lead[]> };
export type Mailer = (m: { to: string[]; subject: string; html: string; text: string; replyTo?: string }) => Promise<boolean>;
export type Contacts = { leadTo: string; whatsapp: string; phone: string; responseTime: string };

const clean = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, max);
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export function normalisePhone(raw: string) {
  const s = String(raw ?? '').replace(/[\s\-().]/g, '');
  if (/^\+94\d{9}$/.test(s)) return s;
  if (/^0094\d{9}$/.test(s)) return '+' + s.slice(2);
  if (/^94\d{9}$/.test(s)) return '+' + s;
  if (/^0\d{9}$/.test(s)) return '+94' + s.slice(1);
  return s;
}

/** Server-side mirror of the client Zod rules (FR-3). Returns null when invalid. */
export function parseLead(b: Record<string, unknown>, now = new Date(), id = crypto.randomUUID()): Lead | null {
  const l: Lead = { id, createdAt: now.toISOString(), firstName: clean(b.firstName, 50), lastName: clean(b.lastName, 50),
    email: clean(b.email, 200), phone: normalisePhone(clean(b.phone, 30)), companyName: clean(b.companyName, 100),
    service: clean(b.service, 80), preferredLanguage: clean(b.preferredLanguage, 20), message: clean(b.message, 2000), page: clean(b.page, 200), status: 'pending', internalSent: false, confirmSent: false };
  const ok = l.firstName.length >= 2 && l.lastName.length >= 1 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(l.email)
    && /^\+94\d{9}$/.test(l.phone) && l.service.length > 0 && l.message.length >= 10 && b.consent === true;
  return ok ? l : null;
}

export function internalEmail(l: Lead) {
  const rows: [string, string][] = [['Name', `${l.firstName} ${l.lastName}`], ['Email', l.email], ['Phone', l.phone],
    ['Company', l.companyName || '-'], ['Service', l.service], ['Preferred language', l.preferredLanguage || '-'], ['Page', l.page], ['Received', l.createdAt], ['Lead ID', l.id], ['Message', l.message]];
  return { subject: `Consultation request: ${l.service || 'General'} (${l.firstName} ${l.lastName})`,
    html: `<table>${rows.map(([k, v]) => `<tr><th align="left" valign="top">${esc(k)}</th><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>`,
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n') };
}

export function confirmationEmail(l: Lead, c: Contacts) {
  const text = `Dear ${l.firstName},\n\nThank you for contacting Deo Matrix. We have received your request.\n\n` +
    `Service: ${l.service}\nCompany: ${l.companyName || '-'}\nYour message:\n${l.message}\n\n${c.responseTime}.\n\n` +
    `Need us sooner? WhatsApp https://wa.me/${c.whatsapp} or call ${c.phone}.\n\nDeo Matrix (Pvt) Ltd`;
  const html = `<p>Dear ${esc(l.firstName)},</p><p>Thank you for contacting Deo Matrix. We have received your request.</p>` +
    `<table><tr><th align="left">Service</th><td>${esc(l.service)}</td></tr><tr><th align="left">Company</th><td>${esc(l.companyName || '-')}</td></tr>` +
    `<tr><th align="left" valign="top">Your message</th><td>${esc(l.message).replace(/\n/g, '<br>')}</td></tr></table>` +
    `<p><strong>${esc(c.responseTime)}.</strong></p><p>Need us sooner? <a href="https://wa.me/${esc(c.whatsapp)}">WhatsApp us</a> or call <a href="tel:${esc(c.phone)}">${esc(c.phone)}</a>.</p>` +
    `<p>Deo Matrix (Pvt) Ltd</p>`;
  return { subject: 'We received your request: Deo Matrix', html, text };
}

/** Sends whichever emails have not gone yet (so a retry never re-sends a confirmation). Returns the updated flags. */
export async function sendLeadEmails(l: Lead, mail: Mailer, c: Contacts) {
  let { internalSent, confirmSent } = l;
  if (!internalSent) { const a = internalEmail(l); internalSent = await mail({ to: [c.leadTo], replyTo: l.email, ...a }).catch(() => false); }
  if (!confirmSent) { const b = confirmationEmail(l, c); confirmSent = await mail({ to: [l.email], replyTo: c.leadTo, ...b }).catch(() => false); }
  return { internalSent, confirmSent, status: (internalSent && confirmSent ? 'emailed' : 'pending') as Lead['status'] };
}

/** Full pipeline. 'accepted' requires the store write; email failure leaves the lead pending for retry. */
export async function acceptLead(l: Lead, store: Store, mail: Mailer, c: Contacts): Promise<{ accepted: boolean; emailed: boolean }> {
  try { await store.put(l); } catch { return { accepted: false, emailed: false }; }
  const r = await sendLeadEmails(l, mail, c);
  await store.update(l.id, r).catch(() => undefined);
  return { accepted: true, emailed: r.status === 'emailed' };
}

export async function retryPending(store: Store, mail: Mailer, c: Contacts, limit = 20) {
  let sent = 0; const list = await store.pending(limit);
  for (const l of list) { const r = await sendLeadEmails(l, mail, c); await store.update(l.id, r); if (r.status === 'emailed') sent++; }
  return { tried: list.length, sent };
}
