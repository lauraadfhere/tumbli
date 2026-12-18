import {setRequestLocale, getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import Wordmark from '@/components/Wordmark';
import TemplatesGallery, {type GalleryItem} from '@/components/TemplatesGallery';
import {CV_TEMPLATES, type CvTemplate} from '@/lib/cv';

const PERSONA: Record<CvTemplate, {key: string; users: string; docx?: string}> = {
  classic: {key: 'classic', users: '98K'},
  modern: {key: 'modern', users: '158K'},
  minimal: {key: 'minimal', users: '76K'},
  serif: {key: 'serif', users: '135K', docx: '/WORDTEMPLATES/cv-serif.docx'},
  onyx: {key: 'onyx', users: '98K', docx: '/WORDTEMPLATES/cv-classic.docx'},
};

const LETTER_PRESETS = [
  'professional', 'confident', 'pivot', 'executive', 'creative', 'technical',
  'graduate', 'internship', 'remote', 'sales', 'referral', 'concise',
] as const;

export default async function TemplatesPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Templates');
  const tpl = await getTranslations('Landing');

  const names: Record<CvTemplate, string> = {
    classic: tpl('tplClassic'),
    modern: tpl('tplModern'),
    minimal: tpl('tplMinimal'),
    serif: tpl('tplSerif'),
    onyx: tpl('tplOnyx'),
  };

  const items: GalleryItem[] = CV_TEMPLATES.map((id) => ({
    id,
    name: names[id],
    desc: t(`${PERSONA[id].key}Desc`),
    users: PERSONA[id].users,
    docx: PERSONA[id].docx,
  }));

  return (
    <div className="min-h-screen bg-zinc-100">
      <section className="border-b-2 border-zinc-900/85 bg-[#ffd900]">
        <div className="mx-auto max-w-6xl px-6 py-14 text-center">
          <div className="flex justify-center">
            <Wordmark size="text-[1.6rem]" />
          </div>
          <p className="mt-5 font-ui text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-700">{t('eyebrow')}</p>
          <h1 className="mt-2 font-semibold text-4xl tracking-tight text-zinc-950 [font-family:Arial,Helvetica,sans-serif] sm:text-5xl">
            {t('title')}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm font-medium text-zinc-800">{t('sub')}</p>
        </div>
      </section>

      {/* CV templates — dark showcase */}
      <section className="bg-zinc-950">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-white/50">{t('cvSection')}</h2>
          <div className="mt-6">
            <TemplatesGallery
              items={items}
              labels={{
                search: t('search'),
                use: t('use'),
                wordDl: t('wordDl'),
                prefilled: t('prefilled'),
                results: t('results', {n: '{n}'}),
                usersChose: t('usersChose', {n: '{n}'}),
              }}
            />
          </div>
        </div>
      </section>

      {/* Cover letter presets */}
      <section className="border-t border-zinc-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-zinc-500">{t('clSection')}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LETTER_PRESETS.map((p) => (
              <div key={p} className="rounded-2xl border-2 border-zinc-200 bg-zinc-50 p-6 transition hover:border-[#027564]">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-950 text-[#ffd900]">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 5h16v14H4zM4 7l8 6 8-6" />
                  </svg>
                </span>
                <h3 className="mt-4 text-base font-semibold text-zinc-950">{t(`cl_${p}`)}</h3>
                <p className="mt-1.5 text-xs leading-5 text-zinc-500">{t(`cl_${p}Desc`)}</p>
                <Link
                  href="/app/cover-letter"
                  className="mt-4 inline-block rounded-full border-2 border-zinc-950 px-4 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-zinc-950 hover:text-[#ffd900]"
                >
                  {t('clUse')}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
