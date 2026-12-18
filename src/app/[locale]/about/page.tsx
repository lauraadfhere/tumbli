import {setRequestLocale, getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import SitePageShell from '@/components/SitePageShell';

export default async function AboutPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Legal');

  return (
    <SitePageShell title={t('aboutTitle')} sub={t('aboutSub')}>
      <h2>{t('about1Title')}</h2>
      <p>{t('about1Body')}</p>
      <h2>{t('about2Title')}</h2>
      <p>{t('about2Body')}</p>
      <h2>{t('about3Title')}</h2>
      <p>{t('about3Body')}</p>
      <p className="mt-8">
        <Link
          href="/signup"
          className="depth-cta inline-flex rounded px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-zinc-950"
        >
          {t('aboutCta')}
        </Link>
      </p>
    </SitePageShell>
  );
}
