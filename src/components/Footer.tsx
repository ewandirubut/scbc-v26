import { Wordmark } from './Logo';
import { company, offices, socials, waLink } from '@/content/site';
import { divisions, servicesIn, divisionHref } from '@/content/services-catalog';
import { legalNav, companyNav } from '@/lib/nav';
import type { Lang } from '@/i18n/config';
import { getT } from '@/i18n/server';
import LanguagePicker from './LanguagePicker';

// Simple single-path brand glyphs (24x24) for the social links.
const SOCIAL_ICON: Record<string, string> = {
  facebook: 'M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z',
  tiktok: 'M16.6 3h-3.1v12.2a2.7 2.7 0 1 1-2.7-2.7c.3 0 .5 0 .8.1V9.4a5.8 5.8 0 1 0 5 5.8V9.1a7.3 7.3 0 0 0 4.2 1.3V7.3a4.2 4.2 0 0 1-4.2-4.3Z',
  linkedin: 'M6.9 8.8H3.8V20h3.1V8.8ZM5.3 3.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM20.2 13.6c0-3-1.6-5-4.4-5-1.4 0-2.4.8-2.8 1.5V8.8H10V20h3.1v-5.6c0-1.5.3-2.9 2.1-2.9 1.8 0 1.8 1.7 1.8 3V20h3.2v-6.4Z',
};

export default function Footer({ lang = 'en' }: { lang?: Lang }) {
  const { t, L } = getT(lang, ['common']);
  return (
    <footer id="legal" className="s-gray pt-12 pb-24 text-xs leading-4 md:pb-12">
      <div className="container-x" style={{ color: 'var(--muted)' }}>
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-1" style={{ color: 'var(--text)' }}>
            <a href={L('/')} className="inline-flex min-h-12 items-center no-underline" style={{ color: 'inherit' }} aria-label={t('Deo Matrix home')}><Wordmark size={28} /></a>
            <p className="mt-3" style={{ color: 'var(--muted)' }}>{company.legalName}. {t(company.tagline)}</p>
            <p className="mt-2" style={{ color: 'var(--muted)' }}>{t('Reg. no. {no}', { no: company.registrationNo })}</p>
            <p className="mt-2" style={{ color: 'var(--muted)' }}>{t('Hotline')} {company.hotlines.map((h, i) => <span key={h.tel}>{i ? ' · ' : ''}<a className="no-underline" style={{ color: 'inherit' }} href={`tel:${h.tel}`}>{h.label}</a></span>)}<br />{t('WhatsApp')} <a className="no-underline" style={{ color: 'inherit' }} href={waLink("Hello Matrix, I'd like a consultation.")} data-loc="footer">{company.whatsapp.label}</a></p>
            <ul className="ft-social m-0 mt-4 flex list-none gap-2 p-0" aria-label={t('Deo Matrix on social media')}>
              {socials.map((x) => (
                <li key={x.id}><a className="ft-social-a" href={x.url} target="_blank" rel="noopener me" aria-label={x.label} title={x.label}>
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d={SOCIAL_ICON[x.id]} /></svg>
                </a></li>
              ))}
            </ul>
          </div>
          <nav aria-label={t('Services')} className="md:col-span-2">
            <h2 className="m-0 caption-3" style={{ color: 'var(--text)' }}>{t('Services')}</h2>
            <ul className="m-0 mt-2 grid list-none grid-cols-1 p-0 sm:grid-cols-2">
              {divisions.map((d) => <li key={d.id}><a className="inline-flex min-h-12 items-center no-underline md:min-h-8" style={{ color: 'var(--muted)' }} href={L(divisionHref(d.id))}>{t(d.shortName)} ({servicesIn(d.id).length})</a></li>)}
              <li><a className="inline-flex min-h-12 items-center no-underline md:min-h-8" style={{ color: 'var(--muted)' }} href={L('/services')}>{t('All {n} services', { n: 35 })}</a></li>
            </ul>
            <h2 className="m-0 mt-6 caption-3" style={{ color: 'var(--text)' }}>{t('Branches')}</h2>
            <ul className="m-0 mt-2 list-none p-0">{offices.map((o) => <li key={o.id} className="py-1">{t(o.name)}: {o.street}, {o.locality}</li>)}</ul>
          </nav>
          <nav aria-label={t('Company')}>
            <h2 className="m-0 caption-3" style={{ color: 'var(--text)' }}>{t('Company')}</h2>
            <ul className="m-0 mt-2 list-none p-0">
              {[...companyNav, ...legalNav].map((l) =>
                <li key={l.href}><a className="inline-flex min-h-12 items-center no-underline md:min-h-8" style={{ color: 'var(--muted)' }} href={L(l.href)}>{t(l.label)}</a></li>)}
            </ul>
            <h2 className="m-0 mt-6 caption-3" style={{ color: 'var(--text)' }}>{t('Language')}</h2>
            <LanguagePicker variant="list" />
          </nav>
        </div>
        <p className="mt-8 border-t pt-6" style={{ borderColor: 'var(--border)' }}><strong>{t('Tool disclaimer:')}</strong> {t('calculators give estimates based on published IRD rates and are not tax advice.')} <a className="link" href={L('/tool-disclaimer')}>{t('Read more')}</a></p>
        <p>{`© ${new Date().getFullYear()} ${company.legalName}. ${t('All rights reserved.')}`}</p>
      </div>
    </footer>
  );
}
