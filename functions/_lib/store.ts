// Persistent lead stores for the Cloudflare Pages Functions (PRD v1.1 §2.5 dual-write).
//   DB (D1 binding)        → preferred. Schema: functions/_lib/schema.sql. Supports retry of failed emails.
//   LEAD_WEBHOOK_URL       → backup webhook (Make / Zapier / Google Apps Script → Sheet). Write-only: no automatic retry;
//                            the internal email failure is visible because the sheet row has no matching inbox email.
import type { Lead, Store } from '../../src/lib/lead-server';

type D1 = { prepare(q: string): { bind(...v: unknown[]): { run(): Promise<unknown>; all<T>(): Promise<{ results: T[] }> } } };
export type StoreEnv = { DB?: D1; LEAD_WEBHOOK_URL?: string; LEAD_WEBHOOK_SECRET?: string };

export function d1Store(db: D1): Store {
  return {
    async put(l) {
      await db.prepare('INSERT INTO leads (id, created_at, first_name, last_name, email, phone, company_name, service, preferred_language, message, page, status, internal_sent, confirm_sent) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
        .bind(l.id, l.createdAt, l.firstName, l.lastName, l.email, l.phone, l.companyName, l.service, l.preferredLanguage ?? '', l.message, l.page, l.status, l.internalSent ? 1 : 0, l.confirmSent ? 1 : 0).run();
    },
    async update(id, p) {
      await db.prepare('UPDATE leads SET status = COALESCE(?, status), internal_sent = COALESCE(?, internal_sent), confirm_sent = COALESCE(?, confirm_sent) WHERE id = ?')
        .bind(p.status ?? null, p.internalSent === undefined ? null : p.internalSent ? 1 : 0, p.confirmSent === undefined ? null : p.confirmSent ? 1 : 0, id).run();
    },
    async pending(limit) {
      const r = await db.prepare("SELECT * FROM leads WHERE status = 'pending' ORDER BY created_at LIMIT ?").bind(limit).all<Record<string, string | number>>();
      return r.results.map((x) => ({ id: String(x.id), createdAt: String(x.created_at), firstName: String(x.first_name), lastName: String(x.last_name),
        email: String(x.email), phone: String(x.phone), companyName: String(x.company_name ?? ''), service: String(x.service), preferredLanguage: String(x.preferred_language ?? ''), message: String(x.message),
        page: String(x.page ?? ''), status: 'pending', internalSent: !!x.internal_sent, confirmSent: !!x.confirm_sent } as Lead));
    },
  };
}

export function webhookStore(url: string, secret?: string): Store {
  const post = async (body: unknown) => {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(secret ? { 'X-Lead-Secret': secret } : {}) }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`webhook ${r.status}`);
  };
  return { put: (l) => post({ type: 'lead', ...l }), update: (id, p) => post({ type: 'update', id, ...p }), pending: async () => [] };
}

export function storeFor(env: StoreEnv): Store | null {
  if (env.DB) return d1Store(env.DB);
  if (env.LEAD_WEBHOOK_URL) return webhookStore(env.LEAD_WEBHOOK_URL, env.LEAD_WEBHOOK_SECRET);
  return null;
}
