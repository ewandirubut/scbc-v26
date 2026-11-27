import { company, waLink } from '@/content/site';
import type { Lang } from '@/i18n/config';
import { getT } from '@/i18n/server';
import LanguagePicker from './LanguagePicker';

/** Persistent mobile bottom action bar: WhatsApp is the primary action, then Call and the form. */
export default function MobileBar({ whatsapp = "Hello Matrix, I'd like a consultation.", consultHref = '/contact#quote', lang = 'en' }: { whatsapp?: string; consultHref?: string; lang?: Lang }) {
  const { t, L } = getT(lang, ['common']);
  return (
    <nav aria-label="Quick contact" className="glass safe-bottom fixed inset-x-0 bottom-0 z-40 grid grid-cols-[2fr_1fr_1fr_auto] gap-2 px-3 pt-2 md:hidden"
      style={{ paddingLeft: 'max(12px, env(safe-area-inset-left))', paddingRight: 'max(12px, env(safe-area-inset-right))', ['--action' as string]: '#0071E3' }}>
      <a className="btn btn-primary px-3" href={waLink(whatsapp)} data-loc="mobile_bar">{t('WhatsApp us')}</a>
      <a className="btn btn-secondary px-3" href={`tel:${company.hotline.tel}`}>{t('Call')}</a>
      <a className="btn btn-secondary px-3" href={L(consultHref)}>{t('Enquire')}</a>
      <LanguagePicker variant="bar" />
    </nav>
  );
}
