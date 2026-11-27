import type { Metadata, Viewport } from 'next';
import '../styles/globals.css';
import { company, siteUrl } from '@/content/site';
import { businessJsonLd, langAlternates } from '@/lib/seo';
import Reveal from '@/components/Reveal';
import ConsentBanner from '@/components/ConsentBanner';
import OfflineBanner from '@/components/OfflineBanner';
import LanguagePicker from '@/components/LanguagePicker';

const title = 'Deo Matrix | Strategy. Solutions. Success. Company Registration, Tax, Accounts & Audit in Sri Lanka';
const description = 'Company registration, tax, accounts and audit: one trusted partner for your business, across Sri Lanka. Deo Matrix (Pvt) Ltd, Mount Lavinia, Trincomalee and Kalmunai.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: '%s | Deo Matrix' },
  description, applicationName: company.brand,
  alternates: langAlternates('/'),
  icons: {
    icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/favicon.svg', type: 'image/svg+xml' }, { url: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  openGraph: { title, description, url: '/', siteName: company.brand, type: 'website', locale: 'en_LK',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Deo Matrix logo' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover',
  themeColor: '#FFFFFF', colorScheme: 'light' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head><noscript><style>{'.reveal,.hero-in,.hero-media{opacity:1!important;transform:none!important;filter:none!important;animation:none!important}.intro{display:none!important}'}</style></noscript></head>
      <body suppressHydrationWarning>
        <a href="#main" className="skip">Skip to content</a>
        <OfflineBanner />
        {children}
        <Reveal />
        <ConsentBanner />
        <LanguagePicker variant="corner" />
        {/* Service worker (Phase 3, offline tools). Production only; inline so it adds no bundle JS. */}
        {process.env.NODE_ENV === 'production' && <script dangerouslySetInnerHTML={{ __html: "if('serviceWorker'in navigator)addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})" }} />}
        {/* Dev only: a worker left over from a local production run serves stale, unhashed dev chunks (hydration mismatch / webpack "reading 'call'"). Remove it and its caches, then reload once. */}
        {process.env.NODE_ENV !== 'production' && <script dangerouslySetInnerHTML={{ __html: "if('serviceWorker'in navigator)navigator.serviceWorker.getRegistrations().then(function(rs){if(!rs.length)return;Promise.all(rs.map(function(r){return r.unregister()}).concat(window.caches?caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}):[])).then(function(){location.reload()})})" }} />}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd()) }} />
      </body>
    </html>
  );
}
