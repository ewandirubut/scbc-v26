import type { Lang } from '@/i18n/config';
import Header from './Header';
import Footer from './Footer';
import MobileBar from './MobileBar';

/** Shared frame for inner pages: nav, main landmark, footer, mobile action bar. */
export default function PageShell({ children, whatsapp, consultHref, lang = 'en' }: { children: React.ReactNode; whatsapp?: string; consultHref?: string; lang?: Lang }) {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} style={{ paddingTop: 'calc(var(--nav-h) + env(safe-area-inset-top))' }}>{children}</main>
      <Footer lang={lang} />
      <MobileBar whatsapp={whatsapp} consultHref={consultHref} lang={lang} />
    </>
  );
}
