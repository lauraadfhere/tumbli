import {setRequestLocale, getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Wordmark from '@/components/Wordmark';
import TemplatesGallery, {type GalleryItem} from '@/components/TemplatesGallery';
import WordLibraryBrowser from '@/components/WordLibraryBrowser';
import {CV_TEMPLATES, type CvTemplate} from '@/lib/cv';
import {WORD_LIBRARY} from '@/lib/word-library';

const PERSONA: Record<CvTemplate, {key: string; users: string; docx?: string}> = {
  classic: {key: 'classic', users: '98K', docx: '/WORDTEMPLATES/cv-classic.docx'},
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
    <div className="site-shell min-h-screen">
      <Navbar lightHero />
      <section className="depth-section--yellow border-b border-[var(--panel-rule)] pt-16">
        <div className="mx-auto max-w-6xl px-6 py-14 text-center">
          <div className="flex justify-center">
            <Wordmark size="text-[1.6rem]" />
          </div>
          <h1 className="depth-heading mx-auto mt-5 justify-center font-display text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">
            {t('title')}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm font-medium text-zinc-800">{t('sub')}</p>
          <p className="mx-auto mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-700">
            {WORD_LIBRARY.count.toLocaleString()} Word templates ready
          </p>
        </div>
      </section>

      <section className="depth-band-dark">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="depth-heading depth-heading--light text-sm font-bold uppercase tracking-[0.18em] text-white/70">
            {t('cvSection')}
          </h2>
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

      <section className="border-t border-[var(--panel-rule)] bg-[var(--panel)]">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <h2 className="depth-heading mb-6 text-sm font-bold uppercase tracking-[0.18em] text-zinc-500">
            {t('librarySection')}
          </h2>
          <WordLibraryBrowser
            labels={{
              title: t('libraryTitle'),
              sub: t('librarySub'),
              search: t('librarySearch'),
              layout: t('libraryLayout'),
              industry: t('libraryIndustry'),
              level: t('libraryLevel'),
              all: t('libraryAll'),
              download: t('libraryDownload'),
              useInEditor: t('libraryUse'),
              showing: t('libraryShowing'),
              empty: t('libraryEmpty'),
              prev: t('libraryPrev'),
              next: t('libraryNext'),
            }}
          />
        </div>
      </section>

      <section className="border-t border-zinc-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <h2 className="depth-heading text-sm font-bold uppercase tracking-[0.18em] text-zinc-500">{t('clSection')}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LETTER_PRESETS.map((p) => (
              <div key={p} className="depth-tile rounded-xl p-6">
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

      <Footer />
    </div>
  );
}
