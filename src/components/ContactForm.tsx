'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { consultationSchema, type Consultation, type ConsultationInput } from '@/lib/validators';
import { serviceOptions, company, waLink, responseTime, resolveServiceOption } from '@/content/site';
import { buildPayload, mailtoHref, resolveConfig } from '@/lib/lead';
import { track } from '@/lib/analytics';

// Endpoint/provider come from env vars at build time (see README "Form delivery" and .env.example).
const cfg = resolveConfig({
  NEXT_PUBLIC_FORM_PROVIDER: process.env.NEXT_PUBLIC_FORM_PROVIDER,
  NEXT_PUBLIC_FORM_ENDPOINT: process.env.NEXT_PUBLIC_FORM_ENDPOINT,
  NEXT_PUBLIC_CONSULT_ENDPOINT: process.env.NEXT_PUBLIC_CONSULT_ENDPOINT,
  NEXT_PUBLIC_WEB3FORMS_KEY: process.env.NEXT_PUBLIC_WEB3FORMS_KEY,
  NEXT_PUBLIC_LEAD_WEBHOOK: process.env.NEXT_PUBLIC_LEAD_WEBHOOK,
});
const turnstileKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';
const COOLDOWN_MS = 60_000; // client-side throttle; real rate limiting happens at the endpoint
const serviceName = (slug: string) => serviceOptions.find((s) => s.slug === slug)?.name ?? 'Other / General Enquiry';

declare global { interface Window { turnstile?: { getResponse: (w?: string) => string | undefined; reset: (w?: string) => void } } }

const post = (url: string, body: unknown) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });

async function submit(d: Consultation): Promise<'sent' | 'mailto'> {
  const name = serviceName(d.service);
  if (cfg.provider === 'mailto') { window.location.href = mailtoHref(company.email, d, name); return 'mailto'; }
  const last = Number(sessionStorage.getItem('matrix-last-lead') || 0);
  if (Date.now() - last < COOLDOWN_MS) throw new Error('too soon');
  const turnstileToken = turnstileKey ? window.turnstile?.getResponse() ?? '' : undefined;
  const payload = buildPayload(cfg, { ...d, turnstileToken }, name, window.location.pathname);
  // Dual-write for hosted providers: the backup store must accept the lead first (PRD v1.1 §2.5).
  if (cfg.webhook) { const w = await post(cfg.webhook, { ...buildPayload({ provider: 'custom', endpoint: '' }, d, name, window.location.pathname), turnstileToken: undefined }); if (!w.ok) throw new Error('store failed'); }
  const r = await post(cfg.endpoint, payload);
  if (!r.ok && !cfg.webhook) throw new Error('send failed'); // with a webhook the lead is already stored
  sessionStorage.setItem('matrix-last-lead', String(Date.now()));
  return 'sent';
}

function Err({ id, msg }: { id: string; msg?: string }) {
  return msg ? <p id={id} role="alert" className="mt-1 text-[14px]" style={{ color: 'var(--error)' }}>{msg}</p> : null;
}

export default function ContactForm({ defaultService = '' }: { defaultService?: string }) {
  const [status, setStatus] = useState<'idle' | 'sent' | 'mailto' | 'fail'>('idle');
  const [svc, setSvc] = useState(resolveServiceOption(defaultService));
  useEffect(() => { // ?service=<code or slug> preselects
    const q = resolveServiceOption(new URLSearchParams(location.search).get('service')); // codes (?service=crp) and legacy slugs
    if (q) { setSvc(q); setValue('service', q); }
    if (!turnstileKey || cfg.provider !== 'custom' || document.getElementById('cf-turnstile')) return;
    const s = document.createElement('script'); s.id = 'cf-turnstile'; s.async = true; s.defer = true;
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'; document.head.appendChild(s);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset, getValues, setValue } =
    useForm<ConsultationInput, unknown, Consultation>({ resolver: zodResolver(consultationSchema), mode: 'onBlur', defaultValues: { service: resolveServiceOption(defaultService), preferredLanguage: '' } });

  const onSubmit = async (d: Consultation) => {
    if (d.website) return; // bot
    try {
      const r = await submit(d); setStatus(r);
      if (r === 'sent') track('consultation_submit', { service: d.service, source_page: location.pathname });
      reset({ service: svc });
    } catch { setStatus('fail'); window.turnstile?.reset(); }
  };

  if (status === 'sent' || status === 'mailto') return (
    <div role="status" className="rounded-[18px] border p-8" style={{ borderColor: 'var(--border)' }}>
      <h3 className="text-[28px] font-semibold m-0">{status === 'sent' ? 'Thank you. We’ve received your request.' : 'Thank you. Your request is ready.'}</h3>
      <p className="mt-3" style={{ color: 'var(--muted)' }}>{status === 'mailto' ? 'Your email app should have opened with your details filled in. Please press send. ' : 'A confirmation is on its way to your inbox. '}{responseTime}.</p>
      <button type="button" className="btn btn-secondary mt-6" onClick={() => setStatus('idle')}>Send another request</button>
    </div>
  );

  type K = keyof ConsultationInput;
  const f = (name: K) => ({ id: `f-${name}`, 'aria-invalid': errors[name] ? true : undefined, 'aria-describedby': errors[name] ? `e-${name}` : undefined, ...register(name) });
  const label = 'block mb-2 text-[14px] font-semibold';
  const req = <span aria-hidden="true" style={{ color: 'var(--error)' }}> *</span>;

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-5 md:grid-cols-2" aria-label="Consultation request">
      {status === 'fail' && (
        <div role="alert" className="md:col-span-2 rounded-xl p-4" style={{ background: 'color-mix(in srgb, var(--error) 12%, transparent)' }}>
          We couldn’t send your request. Please try again, or <a className="link" data-loc="form" href={waLink(`Hello Matrix, I'd like a consultation. ${getValues('message') ?? ''}`)}>message us on WhatsApp</a> or email <a className="link" href={`mailto:${company.email}`}>{company.email}</a>.
        </div>
      )}
      <p className="m-0 text-[13px] md:col-span-2" style={{ color: 'var(--muted)' }}>Fields marked * are required.</p>
      <div><label htmlFor="f-firstName" className={label}>First name{req}</label><input className="field" autoComplete="given-name" required {...f('firstName')} /><Err id="e-firstName" msg={errors.firstName?.message} /></div>
      <div><label htmlFor="f-lastName" className={label}>Last name{req}</label><input className="field" autoComplete="family-name" required {...f('lastName')} /><Err id="e-lastName" msg={errors.lastName?.message} /></div>
      <div><label htmlFor="f-email" className={label}>Email{req}</label><input className="field" type="email" autoComplete="email" required {...f('email')} /><Err id="e-email" msg={errors.email?.message} /></div>
      <div><label htmlFor="f-phone" className={label}>Phone / WhatsApp{req}</label><input className="field" type="tel" inputMode="tel" autoComplete="tel" required placeholder="+94 7X XXX XXXX" {...f('phone')} />
        <p className="mt-1 text-[13px]" style={{ color: 'var(--muted)' }}>+94 format. A local 07X number is converted automatically.</p><Err id="e-phone" msg={errors.phone?.message} /></div>
      <div><label htmlFor="f-companyName" className={label}>Company name <span className="font-normal" style={{ color: 'var(--muted)' }}>(optional)</span></label><input className="field" autoComplete="organization" {...f('companyName')} /></div>
      <div><label htmlFor="f-service" className={label}>Service interested in{req}</label>
        <select className="field" required {...f('service')}><option value="">Select a service</option>
          {[...new Set(serviceOptions.map((s) => s.group))].map((g) => <optgroup key={g} label={g}>{serviceOptions.filter((s) => s.group === g).map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</optgroup>)}</select>
        <Err id="e-service" msg={errors.service?.message} /></div>
      <div><label htmlFor="f-preferredLanguage" className={label}>Preferred language <span className="font-normal" style={{ color: 'var(--muted)' }}>(optional)</span></label>
        <select className="field" {...f('preferredLanguage')}><option value="">No preference</option><option value="English">English</option><option value="Tamil">Tamil</option><option value="Sinhala">Sinhala</option></select></div>
      <div className="md:col-span-2"><label htmlFor="f-message" className={label}>Message{req}</label><textarea rows={5} className="field" required maxLength={2000} {...f('message')} /><Err id="e-message" msg={errors.message?.message} /></div>
      <div className="hidden" aria-hidden="true"><label htmlFor="f-website">Website</label><input tabIndex={-1} autoComplete="off" {...register('website')} id="f-website" /></div>
      <div className="md:col-span-2">
        <label className="flex min-h-12 items-start gap-3 text-[15px]"><input type="checkbox" className="mt-1 h-5 w-5" aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? 'e-consent' : undefined} {...register('consent')} />
          <span>I agree that Matrix may use these details to respond to my request, as described in the <a className="link" href="/privacy">privacy policy</a>.</span></label>
        <Err id="e-consent" msg={errors.consent?.message} />
      </div>
      {turnstileKey && cfg.provider === 'custom' && <div className="cf-turnstile md:col-span-2" data-sitekey={turnstileKey} data-theme="light" />}
      <div className="md:col-span-2">
        <p className="m-0 mb-3 font-semibold">{responseTime}.</p>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send enquiry'}</button>
      </div>
    </form>
  );
}
