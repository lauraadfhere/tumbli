'use client';

import {useEffect, useRef, useState} from 'react';
import {useTranslations, useLocale} from 'next-intl';
import {useRouter} from '@/i18n/navigation';
import {useSearchParams} from 'next/navigation';
import Parse, {initParse} from '@/lib/parse';
import {CV_TEMPLATES, starterCvData, type CvTemplate} from '@/lib/cv';
import TemplateThumb from './TemplateThumb';
import CvChatCreator from './CvChatCreator';
import Spinner from './Spinner';
import {incrementTemplateUsage} from '@/lib/templates';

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
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {CV_TEMPLATES.map((template) => (
          <button
            key={template}
            onClick={() => pick(template)}
            disabled={creating !== null}
            className="group text-left disabled:opacity-60"
          >
            <div className="relative rounded border border-zinc-200 bg-white p-3 transition group-hover:border-white/30 group-hover:shadow-[0_16px_40px_-16px_rgba(0,0,0,0.3)]">
              <TemplateThumb variant={template} />
              <span className="absolute left-2 top-2 rounded-full bg-zinc-950 px-2 py-0.5 font-ui text-[9px] font-bold uppercase tracking-wide text-[#ffd900]">
                {t('prefilled')}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between px-1">
              <span className="text-sm font-medium text-zinc-800">
                {creating === template ? t('creating') : templateLabels[template]}
              </span>
              <span className="rounded-full border border-zinc-200 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-400">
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
