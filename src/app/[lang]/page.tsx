import type { Metadata } from 'next';
import HomeView from '@/views/HomeView';
import { otherLocales, type Lang } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { pageMeta } from '@/lib/seo';

export const dynamicParams = false;
export function generateStaticParams() { return otherLocales.map((lang) => ({ lang })); }

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const { t } = getT(lang, ['home']);
  const title = t('Deo Matrix | Strategy. Solutions. Success. Company Registration, Tax, Accounts & Audit in Sri Lanka');
  const m = pageMeta({ lang, path: '/', title, description: t('Company registration, tax, accounts and audit: one trusted partner for your business, across Sri Lanka. Deo Matrix (Pvt) Ltd, Mount Lavinia, Trincomalee and Kalmunai.') });
  return { ...m, title: { absolute: title } };
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return <HomeView lang={lang} />;
}
