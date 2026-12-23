import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { StoreProvider } from '@/lib/store';
import { DemoBanner, MobileNav, SiteFooter, SiteHeader, Toaster } from '@/components/site-shell';

// ??????? ?? ?????? public/fonts ?? next/font/local ???????? ??????? ?? ???????
// ??? basePath (??? GitHub Pages) ?? ?????? ???? ????.
const vazirmatn = localFont({
  src: [
    { path: '../../public/fonts/Vazirmatn-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../../public/fonts/Vazirmatn-Medium.woff2', weight: '500', style: 'normal' },
    { path: '../../public/fonts/Vazirmatn-SemiBold.woff2', weight: '600', style: 'normal' },
    { path: '../../public/fonts/Vazirmatn-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-vazirmatn-loaded',
  display: 'swap',
});

const estedad = localFont({
  src: [
    { path: '../../public/fonts/Estedad-Bold.woff2', weight: '700', style: 'normal' },
    { path: '../../public/fonts/Estedad-ExtraBold.woff2', weight: '800', style: 'normal' },
    { path: '../../public/fonts/Estedad-Black.woff2', weight: '900', style: 'normal' },
  ],
  variable: '--font-estedad-loaded',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'تَن‌پوش — کمد کپسولی پوشاک مردانه',
    template: '%s | تَن‌پوش',
  },
  description:
    'تَن‌پوش؛ فروشگاه کپسولی پوشاک مردانه با اتاق پرو خصوصی و کیف پول. این یک دموی نمایشی بدون پایگاه‌داده است؛ پرداخت و پرو واقعی نیست.',
  applicationName: 'تَن‌پوش',
  keywords: ['پوشاک مردانه', 'کمد کپسولی', 'اتاق پرو', 'تَن‌پوش', 'دمو'],
};

export const viewport: Viewport = {
  themeColor: '#F4EFE6',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} ${estedad.variable}`}>
      <body className="min-h-screen pt-[var(--demo-h)] antialiased">
        <StoreProvider>
          <DemoBanner />
          <SiteHeader />
          <main className="min-h-[62vh] pb-24 md:pb-0">{children}</main>
          <SiteFooter />
          <MobileNav />
          <Toaster />
        </StoreProvider>
      </body>
    </html>
  );
}
