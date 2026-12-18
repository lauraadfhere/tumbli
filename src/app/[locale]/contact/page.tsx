import {setRequestLocale, getTranslations} from 'next-intl/server';
import SitePageShell from '@/components/SitePageShell';

export default async function ContactPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Legal');

  return (
    <SitePageShell title={t('contactTitle')} sub={t('contactSub')}>
      <h2>{t('contact1Title')}</h2>
      <p>{t('contact1Body')}</p>
      <p>
        <a className="font-semibold text-zinc-950 underline underline-offset-4" href="mailto:hello@tumbli.app">
          hello@tumbli.app
        </a>
      </p>
      <h2>{t('contact2Title')}</h2>
      <p>{t('contact2Body')}</p>
      <ul>
        <li>{t('contact2a')}</li>
        <li>{t('contact2b')}</li>
        <li>{t('contact2c')}</li>
      </ul>
    </SitePageShell>
  );
}
