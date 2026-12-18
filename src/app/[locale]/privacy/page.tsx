import {setRequestLocale, getTranslations} from 'next-intl/server';
import SitePageShell from '@/components/SitePageShell';

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Legal');

  return (
    <SitePageShell title={t('privacyTitle')} sub={t('privacySub')}>
      <h2>{t('privacy1Title')}</h2>
      <p>{t('privacy1Body')}</p>
      <h2>{t('privacy2Title')}</h2>
      <p>{t('privacy2Body')}</p>
      <ul>
        <li>{t('privacy2a')}</li>
        <li>{t('privacy2b')}</li>
        <li>{t('privacy2c')}</li>
      </ul>
      <h2>{t('privacy3Title')}</h2>
      <p>{t('privacy3Body')}</p>
      <h2>{t('privacy4Title')}</h2>
      <p>{t('privacy4Body')}</p>
      <h2>{t('privacy5Title')}</h2>
      <p>{t('privacy5Body')}</p>
    </SitePageShell>
  );
}
