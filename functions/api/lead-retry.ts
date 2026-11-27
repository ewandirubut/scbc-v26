// Re-sends emails for leads still 'pending' in D1. Call from a cron (e.g. a Cloudflare Worker cron trigger or an
// uptime pinger) with: POST /api/lead-retry  Authorization: Bearer <RETRY_TOKEN>
import { retryPending } from '../../src/lib/lead-server';
import { storeFor, type StoreEnv } from '../_lib/store';
import { contactsFor, resendMailer, type MailEnv } from '../_lib/mail';

type Env = StoreEnv & MailEnv & { RETRY_TOKEN?: string };
export async function onRequestPost({ request, env }: { request: Request; env: Env }) {
  if (!env.RETRY_TOKEN || request.headers.get('Authorization') !== `Bearer ${env.RETRY_TOKEN}`) return new Response('Forbidden', { status: 403 });
  const store = storeFor(env);
  if (!store) return new Response('No store', { status: 500 });
  return Response.json(await retryPending(store, resendMailer(env), contactsFor(env)));
}
