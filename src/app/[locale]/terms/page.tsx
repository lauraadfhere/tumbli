import {setRequestLocale, getTranslations} from 'next-intl/server';
import SitePageShell from '@/components/SitePageShell';

export default async function TermsPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Legal');

  return (
    <SitePageShell title={t('termsTitle')} sub={t('termsSub')}>
      <h2>{t('terms1Title')}</h2>
      <p>{t('terms1Body')}</p>
      <h2>{t('terms2Title')}</h2>
      <p>{t('terms2Body')}</p>
      <h2>{t('terms3Title')}</h2>
      <p>{t('terms3Body')}</p>
      <h2>{t('terms4Title')}</h2>
      <p>{t('terms4Body')}</p>
      <h2>{t('terms5Title')}</h2>
      <p>{t('terms5Body')}</p>
    </SitePageShell>
  );
}
