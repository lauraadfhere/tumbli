import type {Metadata} from 'next';
import localFont from 'next/font/local';
import {Geist, Geist_Mono, Instrument_Serif, Zilla_Slab} from 'next/font/google';
import {NextIntlClientProvider, hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import CookieBanner from '@/components/CookieBanner';
import ChatBot from '@/components/ChatBot';
import '../globals.css';
import '../depth.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const rundText = localFont({
  src: '../../fonts/rund-text.woff2',
  variable: '--font-rund',
  weight: '100 900',
});

const elizeth = localFont({
  src: '../../fonts/elizeth.woff2',
  variable: '--font-elizeth',
  weight: '500',
});

const zillaSlab = Zilla_Slab({
  variable: '--font-zilla',
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin', 'latin-ext'],
});

const libertinage = localFont({
  src: '../../fonts/libertinage.ttf',
  variable: '--font-libertinage',
});

const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  weight: '400',
  style: ['normal', 'italic'],
  subsets: ['latin'],
});


export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Metadata'});
  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} ${rundText.variable} ${elizeth.variable} ${zillaSlab.variable} ${libertinage.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider>
          {children}
          <CookieBanner />
          <ChatBot />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
