'use client';

import {useEffect, useRef, useState} from 'react';
import {useTranslations, useLocale} from 'next-intl';
import {useRouter} from '@/i18n/navigation';
import {useSearchParams} from 'next/navigation';
import Parse, {initParse} from '@/lib/parse';
import {CV_TEMPLATES, starterCvData, type CvTemplate} from '@/lib/cv';
import CvChatCreator from './CvChatCreator';
import Spinner from './Spinner';
import {incrementTemplateUsage} from '@/lib/templates';
import TemplateThumb from './TemplateThumb';

export default function NewCvPicker() {
  const t = useTranslations('CvNew');
  const tplNames = useTranslations('Landing');
  const locale = useLocale();
  const router = useRouter();
  const [creating, setCreating] = useState<CvTemplate | null>(null);
  const [error, setError] = useState('');
  const searchParams = useSearchParams();
  const autoStarted = useRef(false);

  async function pick(template: CvTemplate) {
    initParse();
    const user = Parse.User.current();
    if (!user) {
      router.replace('/login');
      return;
    }
    setError('');
    setCreating(template);
    try {
      const cv = new Parse.Object('CV');
      cv.set('owner', user);
      cv.set('title', t('untitled'));
      cv.set('templateId', template);
      cv.set('data', starterCvData(template));
      cv.set('language', locale);
      cv.set('isPublic', false);
      cv.set('version', 1);
      const acl = new Parse.ACL();
      acl.setReadAccess(user, true);
      acl.setWriteAccess(user, true);
      cv.setACL(acl);
      const saved = await cv.save();
      void incrementTemplateUsage(template);
      router.push(`/app/cv/${saved.id}/edit`);
    } catch (err) {
      setError((err as {message?: string}).message ?? 'Error');
      setCreating(null);
    }
  }

  // ?template=classic deep-link — auto-starts the chosen template
  useEffect(() => {
    const preset = searchParams.get('template') as CvTemplate | null;
    if (preset && CV_TEMPLATES.includes(preset) && !autoStarted.current) {
      autoStarted.current = true;
      void pick(preset);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const templateLabels: Record<CvTemplate, string> = {
    classic: tplNames('tplClassic'),
    modern: tplNames('tplModern'),
    minimal: tplNames('tplMinimal'),
    serif: tplNames('tplSerif'),
    onyx: tplNames('tplOnyx'),
  };

  // Deep-link flow (?template=…) — skip the picker entirely, go straight to the editor
  const presetTemplate = searchParams.get('template') as CvTemplate | null;
  if (presetTemplate && CV_TEMPLATES.includes(presetTemplate) && !error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Spinner className="h-10 w-10" />
        <p className="text-sm font-medium text-zinc-500">{t('creating')}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>
      <p className="mt-1.5 text-sm text-zinc-400">{t('subtitle')}</p>
      <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-violet-600">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="m12 3 1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3Z" />
        </svg>
        {t('prefilledHint')}
      </p>
      {error && (
        <div className="mt-4 rounded border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}
      <div className="cv-cover-shelf mt-8 !grid-cols-2 lg:!grid-cols-3 xl:!grid-cols-5">
        {CV_TEMPLATES.map((template) => (
          <button
            key={template}
            type="button"
            onClick={() => pick(template)}
            disabled={creating !== null}
            className="group text-left disabled:opacity-60"
          >
            <div className="cv-cover relative mb-3 bg-white transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[var(--shadow-float)]">
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-0 z-10 w-[3px] bg-zinc-950" />
              <div className="aspect-[2/3] w-full overflow-hidden bg-[#f7f6f2] p-3">
                <div className="h-full overflow-hidden rounded-[2px] border border-zinc-200/80 bg-white">
                  <TemplateThumb variant={template} />
                </div>
              </div>
              <span className="absolute end-2 top-2 rounded bg-zinc-950/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#ffd900]">
                ATS · {t('prefilled')}
              </span>
              <span className="absolute inset-x-3 bottom-3 translate-y-1 rounded bg-[#ffd900] py-2 text-center text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-950 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                {creating === template ? t('creating') : templateLabels[template]}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 px-0.5">
              <span className="text-sm font-semibold text-zinc-900">
                {creating === template ? t('creating') : templateLabels[template]}
              </span>
              <span className="rounded-full border border-zinc-300 bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-500">
                ATS
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Chat — merged into the page bottom edge */}
      <div className="-mx-6 mt-12 bg-zinc-950 px-6 pt-8 sm:rounded-t-3xl">
        <div className="mx-auto max-w-2xl">
          <CvChatCreator />
        </div>
      </div>
    </div>
  );
}
