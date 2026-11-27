// Cloudflare Pages Function: lead endpoint with dual-write (PRD v1.1 §2.5).
// Use with NEXT_PUBLIC_FORM_PROVIDER=custom and NEXT_PUBLIC_FORM_ENDPOINT=/api/consultation.
// Bindings/secrets (Cloudflare Pages → Settings):
//   DB (D1 binding, preferred) or LEAD_WEBHOOK_URL (+ optional LEAD_WEBHOOK_SECRET): the persistent store. One is REQUIRED.
//   RESEND_API_KEY (required), LEAD_TO (default info@deomatrix.com), LEAD_FROM (sender on a Resend-verified domain),
//   CONTACT_WHATSAPP, CONTACT_PHONE (used in the auto-confirmation email),
//   TURNSTILE_SECRET (optional), ALLOWED_ORIGIN (optional), RATE_LIMIT (optional KV: 5 requests / 10 min per IP),
//   RETRY_TOKEN (for /api/lead-retry).
import { acceptLead, parseLead } from '../../src/lib/lead-server';
import { storeFor, type StoreEnv } from '../_lib/store';
import { contactsFor, resendMailer, type MailEnv } from '../_lib/mail';

type KV = { get(k: string): Promise<string | null>; put(k: string, v: string, o?: { expirationTtl?: number }): Promise<void> };
type Env = StoreEnv & MailEnv & { TURNSTILE_SECRET?: string; ALLOWED_ORIGIN?: string; RATE_LIMIT?: KV };
type Ctx = { request: Request; env: Env };

const json = (status: number, body: unknown, origin = '*') => new Response(status === 204 ? null : JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' } });

export const onRequestOptions = ({ env }: Ctx) => json(204, null, env.ALLOWED_ORIGIN || '*');

export async function onRequestPost({ request, env }: Ctx): Promise<Response> {
  const origin = env.ALLOWED_ORIGIN || '*';
  if (env.ALLOWED_ORIGIN && request.headers.get('Origin') !== env.ALLOWED_ORIGIN) return json(403, { ok: false }, origin);
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (env.RATE_LIMIT) {
    const k = `lead:${ip}`; const n = Number((await env.RATE_LIMIT.get(k)) || 0);
    if (n >= 5) return json(429, { ok: false, error: 'rate_limited' }, origin);
    await env.RATE_LIMIT.put(k, String(n + 1), { expirationTtl: 600 });
  }
  let b: Record<string, unknown>;
  try { b = await request.json(); } catch { return json(400, { ok: false }, origin); }
  if (String(b.website ?? '').trim()) return json(200, { ok: true }, origin); // honeypot: pretend success
  const lead = parseLead(b);
  if (!lead) return json(422, { ok: false, error: 'invalid' }, origin);
  if (env.TURNSTILE_SECRET) {
    const v = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: String(b.turnstileToken ?? '').slice(0, 4096), remoteip: ip }) });
    if (!((await v.json()) as { success?: boolean }).success) return json(403, { ok: false, error: 'captcha' }, origin);
  }
  const store = storeFor(env);
  if (!store) return json(500, { ok: false, error: 'no_store' }, origin);
  const r = await acceptLead(lead, store, resendMailer(env), contactsFor(env));
  // Accepted once stored, even if email failed (it is retried from the store).
  return r.accepted ? json(200, { ok: true, id: lead.id, emailed: r.emailed }, origin) : json(502, { ok: false, error: 'store_failed' }, origin);
}
