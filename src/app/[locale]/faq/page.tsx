import {setRequestLocale, getTranslations} from 'next-intl/server';
import SitePageShell from '@/components/SitePageShell';

const FAQ_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8'] as const;

export default async function FaqPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Legal');

  return (
    <SitePageShell title={t('faqTitle')} sub={t('faqSub')}>
      <div className="depth-faq-list !max-w-none rounded-b-lg">
        {FAQ_KEYS.map((key) => (
          <details key={key} open={key === '1'}>
            <summary>{t(`faq${key}Q`)}</summary>
            <div>{t(`faq${key}A`)}</div>
          </details>
        ))}
      </div>
    </SitePageShell>
  );
}
