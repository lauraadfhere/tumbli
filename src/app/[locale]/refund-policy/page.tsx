import {setRequestLocale, getTranslations} from 'next-intl/server';
import SitePageShell from '@/components/SitePageShell';

export default async function RefundPolicyPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Legal');

  return (
    <SitePageShell title={t('refundTitle')} sub={t('refundSub')}>
      <h2>{t('refund1Title')}</h2>
      <p>{t('refund1Body')}</p>
      <h2>{t('refund2Title')}</h2>
      <p>{t('refund2Body')}</p>
      <h2>{t('refund3Title')}</h2>
      <p>{t('refund3Body')}</p>
    </SitePageShell>
  );
}
