import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveConfig, buildPayload, mailtoHref, normalisePhone, type LeadInput } from './lead.ts';
import { parseLead, acceptLead, retryPending, confirmationEmail, type Lead, type Store, type Mailer } from './lead-server.ts';

const d: LeadInput = { firstName: 'Test', lastName: 'User', phone: '+94762100777', email: 't@example.com', companyName: 'Acme', service: 'taxation', message: 'Need VAT help please', consent: true, website: '' };

test('phone normalisation to +94', () => {
  assert.equal(normalisePhone('076 210 0777'), '+94762100777');
  assert.equal(normalisePhone('+94 76-210-0777'), '+94762100777');
  assert.equal(normalisePhone('0094762100777'), '+94762100777');
  assert.equal(normalisePhone('762100777'), '+94762100777');
  assert.equal(normalisePhone('12345'), '12345');
});
test('no env → mailto fallback', () => { assert.equal(resolveConfig({}).provider, 'mailto'); });
test('web3forms needs a key; payload has v1.1 fields and no honeypot', () => {
  assert.equal(resolveConfig({ NEXT_PUBLIC_FORM_PROVIDER: 'web3forms' }).provider, 'mailto');
  const c = resolveConfig({ NEXT_PUBLIC_FORM_PROVIDER: 'web3forms', NEXT_PUBLIC_WEB3FORMS_KEY: 'k', NEXT_PUBLIC_LEAD_WEBHOOK: 'https://hook' });
  assert.equal(c.endpoint, 'https://api.web3forms.com/submit'); assert.equal(c.webhook, 'https://hook');
  const p = buildPayload(c, d, 'Taxation', '/contact');
  assert.equal(p.access_key, 'k'); assert.equal(p.name, 'Test User'); assert.equal(p.companyName, 'Acme');
  assert.equal('website' in p, false);
});
test('formspree and custom', () => {
  assert.equal(resolveConfig({ NEXT_PUBLIC_FORM_PROVIDER: 'formspree', NEXT_PUBLIC_FORM_ENDPOINT: 'https://formspree.io/f/x' }).provider, 'formspree');
  const c = resolveConfig({ NEXT_PUBLIC_FORM_ENDPOINT: '/api/consultation' });
  assert.equal(c.provider, 'custom'); assert.equal(buildPayload(c, d, 'Taxation', '/').consent, true);
});
test('mailto encodes details', () => {
  const h = mailtoHref('info@deomatrix.com', d, 'Taxation');
  assert.ok(h.startsWith('mailto:info@deomatrix.com?subject=Consultation%20request%3A%20Taxation'));
  assert.ok(decodeURIComponent(h).includes('Name: Test User'));
});

// Server pipeline (dual-write)
const contacts = { leadTo: 'info@deomatrix.com', whatsapp: '94762100777', phone: '+94 11 7780 838', responseTime: 'We respond within 1 business day' };
function memStore(fail = false) {
  const rows = new Map<string, Lead>();
  const s: Store = { async put(l) { if (fail) throw new Error('down'); rows.set(l.id, { ...l }); },
    async update(id, p) { rows.set(id, { ...rows.get(id)!, ...p }); },
    async pending() { return [...rows.values()].filter((l) => l.status === 'pending'); } };
  return { s, rows };
}
const body = { ...d, phone: '076 210 0777', page: '/contact' };

test('parseLead validates and normalises', () => {
  assert.equal(parseLead(body, new Date(), 'x')!.phone, '+94762100777');
  assert.equal(parseLead({ ...body, consent: false }), null);
  assert.equal(parseLead({ ...body, message: 'short' }), null);
  assert.equal(parseLead({ ...body, phone: '12345' }), null);
});
test('accepted only after store write; emails both parties', async () => {
  const sent: string[] = []; const mail: Mailer = async (m) => { sent.push(m.to[0]); return true; };
  const { s, rows } = memStore();
  const r = await acceptLead(parseLead(body, new Date(), 'a')!, s, mail, contacts);
  assert.deepEqual(r, { accepted: true, emailed: true }); assert.deepEqual(sent, ['info@deomatrix.com', 't@example.com']);
  assert.equal(rows.get('a')!.status, 'emailed');
  const bad = await acceptLead(parseLead(body, new Date(), 'b')!, memStore(true).s, mail, contacts);
  assert.equal(bad.accepted, false);
});
test('email failure → pending, retry sends only what is missing', async () => {
  let down = true; const sent: string[] = [];
  const mail: Mailer = async (m) => { if (down && m.to[0] === 'info@deomatrix.com') return false; sent.push(m.to[0]); return true; };
  const { s, rows } = memStore();
  const r = await acceptLead(parseLead(body, new Date(), 'c')!, s, mail, contacts);
  assert.deepEqual(r, { accepted: true, emailed: false }); assert.equal(rows.get('c')!.status, 'pending');
  down = false; sent.length = 0;
  assert.deepEqual(await retryPending(s, mail, contacts), { tried: 1, sent: 1 });
  assert.deepEqual(sent, ['info@deomatrix.com']); // confirmation not re-sent
});
test('confirmation email has summary, response line and contacts, escaped', () => {
  const e = confirmationEmail(parseLead({ ...body, message: '<b>hi</b> there friends' }, new Date(), 'e')!, contacts);
  assert.ok(e.text.includes('We respond within 1 business day')); assert.ok(e.html.includes('wa.me/94762100777'));
  assert.ok(e.html.includes('&lt;b&gt;')); assert.ok(e.text.includes('Service: taxation'));
});
