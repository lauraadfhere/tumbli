import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';

export default function NotFoundPage() {
  const t = useTranslations('NotFoundPage');

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
        {t('title')}
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400">{t('description')}</p>
      <Link
        href="/"
        className="rounded-full bg-zinc-900 px-6 py-2.5 font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        {t('back')}
      </Link>
    </div>
  );
}
