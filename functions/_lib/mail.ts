import type { Mailer, Contacts } from '../../src/lib/lead-server';
export type MailEnv = { RESEND_API_KEY: string; LEAD_FROM?: string; LEAD_TO?: string; CONTACT_WHATSAPP?: string; CONTACT_PHONE?: string };

export const resendMailer = (env: MailEnv): Mailer => async (m) => {
  const r = await fetch('https://api.resend.com/emails', { method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.LEAD_FROM || 'Matrix Website <onboarding@resend.dev>', to: m.to, reply_to: m.replyTo, subject: m.subject, html: m.html, text: m.text }) });
  return r.ok;
};

// TODO(verify): CONTACT_WHATSAPP default follows src/content/site.ts (WhatsApp line not yet confirmed by Matrix).
export const contactsFor = (env: MailEnv): Contacts => ({
  leadTo: env.LEAD_TO || 'info@deomatrix.com', whatsapp: env.CONTACT_WHATSAPP || '94762100777',
  phone: env.CONTACT_PHONE || '+94 11 7780 838', responseTime: 'We respond within 1 business day' });
