import { notFound } from 'next/navigation';
import { isLang, otherLocales } from '@/i18n/config';

// Translated pages (/ta, /si, /hi, /de, /fr). The root layout renders <html lang="en">; this sets the real
// language before first paint so screen readers, fonts and browser translation prompts behave correctly.
export const dynamicParams = false;
export function generateStaticParams() { return otherLocales.map((lang) => ({ lang })); }

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang) || lang === 'en') notFound();
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(lang)}` }} />
      {children}
    </>
  );
}
