'use client';

import {use, useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {useRouter, Link} from '@/i18n/navigation';
import Parse, {initParse} from '@/lib/parse';
import {normalizeCvData, type CvData, type CvTemplate} from '@/lib/cv';
import {exportCvDoc} from '@/lib/export';
import CvDocument from './CvDocument';
import Spinner from './Spinner';
import {TemplatePicker} from './CvPanels';

export default function CvFullView({params}: {params: Promise<{cvId: string}>}) {
  const {cvId} = use(params);
  const t = useTranslations('FullView');
  const router = useRouter();
  const [data, setData] = useState<CvData | null>(null);
  const [cvObject, setCvObject] = useState<Parse.Object | null>(null);
  const [cvTitle, setCvTitle] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [applying, setApplying] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    initParse();
    const user = Parse.User.current();
    if (!user) {
      router.replace('/login');
      return;
    }
    new Parse.Query('CV')
      .get(cvId)
      .then((cv) => {
        setCvObject(cv);
        setCvTitle(cv.get('title') ?? '');
        setData(normalizeCvData(cv.get('data') as CvData | undefined, cv.get('templateId') ?? 'classic'));
      })
      .catch(() => setNotFound(true));
  }, [cvId, router]);

  async function applyTemplate(tp: string) {
    if (!data || !cvObject) return;
    const next = {...data, layout: {...data.layout, template: tp}};
    setData(next);
    setApplying(true);
    try {
      cvObject.set('data', next);
      cvObject.set('templateId', tp);
      await cvObject.save();
    } finally {
      setApplying(false);
    }
  }

  if (notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-zinc-400">
        CV not found.
      </div>
    );
  }
  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  const template = data.layout.template || 'classic';

  return (
    <div className="flex min-h-screen flex-col bg-zinc-100">
      {/* Chrome bar */}
      <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between bg-zinc-950 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={`/app/cv/${cvId}/edit`}
            className="flex h-7 w-7 items-center justify-center text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
            aria-label={t('backToEdit')}
            title={t('backToEdit')}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5m0 0 7 7m-7-7 7-7" />
            </svg>
          </Link>
          <span className="truncate text-sm font-medium text-white">{cvTitle || t('untitled')}</span>
          <span className="rounded-full border border-white/15 px-2 py-0.5 font-ui text-[10px] font-bold uppercase tracking-wide text-zinc-400">
            {t('fullView')}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {/* Template switcher — slide-in picker, same as the editor */}
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            disabled={applying}
            className="flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 font-ui text-[11px] font-bold text-zinc-300 transition hover:border-white/40 hover:text-white disabled:opacity-50"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="3" width="7" height="18" rx="1" /><rect x="14" y="3" width="7" height="8" rx="1" /><rect x="14" y="15" width="7" height="6" rx="1" />
            </svg>
            {t('templates')}: <span className="capitalize text-[#ffd900]">{t(`tpl_${template}`)}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            title={t('printHint')}
            className="ms-2 flex h-7 w-7 items-center justify-center rounded-none border border-white/15 text-zinc-300 transition hover:bg-white/10"
            aria-label={t('printHint')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => exportCvDoc(data, cvTitle || 'cv')}
            className="ms-2 flex items-center gap-2 bg-[#ffd900] px-4 py-1.5 font-ui text-xs font-bold uppercase tracking-[0.08em] text-zinc-950 transition hover:bg-[#e6c400]"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
            </svg>
            {t('download')}
          </button>
        </div>
      </header>

      {/* Full-extension document */}
      <main className="flex-1 overflow-y-auto py-10" id="cv-print-area">
        <div className="mx-auto max-w-[820px] px-4">
          <CvDocument data={data} variant={template as CvTemplate} />
        </div>
      </main>

      {pickerOpen && (
        <TemplatePicker
          value={template as CvTemplate}
          onPick={(tp) => applyTemplate(tp)}
          onDone={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}
