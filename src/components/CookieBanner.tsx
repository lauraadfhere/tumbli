'use client';

import {useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import Wordmark from './Wordmark';

const KEY = 'itool-cookie-consent';

export default function CookieBanner() {
  const t = useTranslations('Cookie');
  const [visible, setVisible] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [prefs, setPrefs] = useState({analytics: true, ads: false});

  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    if (!stored) {
      const timer = setTimeout(() => setVisible(true), 900);
      return () => clearTimeout(timer);
    }
  }, []);

  function choose(value: 'all' | 'essential' | {analytics: boolean; ads: boolean}) {
    localStorage.setItem(KEY, typeof value === 'string' ? value : JSON.stringify(value));
    setVisible(false);
  }

  if (!visible) return null;

  const section = 'mt-5 first:mt-0';
  const sectionTitle = 'text-sm font-bold text-zinc-950';
  const sectionText = 'mt-1.5 text-[13px] leading-5 text-zinc-500';
  const toggle = (on: boolean) =>
    `relative h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-zinc-950' : 'bg-zinc-300'}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('title')}
      className="cookie-in fixed inset-0 z-[80] flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-[2px]"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-[0_40px_90px_-20px_rgba(0,0,0,0.5)]">
        {/* header — continue without accepting + logo */}
        <div className="shrink-0 px-7 pt-5">
          <button
            onClick={() => choose('essential')}
            className="float-end text-[13px] font-medium text-zinc-900 underline-offset-2 hover:underline"
          >
            {t('continueNoAccept')}
          </button>
          <div className="flex justify-center pt-6">
            <Wordmark size="text-[2.2rem]" />
          </div>
          <p className="mx-auto mt-4 max-w-lg text-center text-[15px] font-semibold leading-6 text-zinc-800">
            {t('intro')}
          </p>
        </div>

        {/* scrollable body */}
        <div className="mt-4 flex-1 overflow-y-auto border-t border-zinc-100 px-7 py-5">
          <div className={section}>
            <h3 className={sectionTitle}>{t('necessaryTitle')}</h3>
            <p className={sectionText}>
              {t('necessaryText')}{' '}
              <Link href="/privacy" className="underline underline-offset-2 hover:text-zinc-950">
                {t('cookiesLink')}
              </Link>{' '}
              {t('necessaryText2')}
            </p>
            <p className={sectionText}>{t('necessaryText3')}</p>
          </div>

          <div className={section}>
            <h3 className={sectionTitle}>{t('adsTitle')}</h3>
            <p className={sectionText}>{t('adsText')}</p>
          </div>

          {/* personalization toggles */}
          {customize && (
            <div className={`${section} space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4`}>
              {(
                [
                  ['analytics', t('analyticsTitle'), t('analyticsText')],
                  ['ads', t('adsToggleTitle'), t('adsToggleText')],
                ] as const
              ).map(([k, title, text]) => (
                <div key={k} className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[13px] font-semibold text-zinc-900">{title}</p>
                    <p className="text-xs text-zinc-500">{text}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs[k]}
                    onClick={() => setPrefs((p) => ({...p, [k]: !p[k]}))}
                    className={toggle(prefs[k])}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-[#ffd900] shadow transition-all ${prefs[k] ? 'left-[22px]' : 'left-0.5'}`}
                    />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => choose(prefs)}
                className="w-full rounded-full border border-zinc-300 bg-white py-2 text-[13px] font-semibold text-zinc-800 transition hover:border-zinc-950"
              >
                {t('saveChoices')}
              </button>
            </div>
          )}
        </div>

        {/* actions */}
        <div className="flex shrink-0 items-center justify-center gap-3 border-t border-zinc-100 px-7 py-4">
          <button
            onClick={() => setCustomize((c) => !c)}
            className="rounded-full bg-zinc-200 px-6 py-3 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-300"
          >
            {t('personalize')}
          </button>
          <button
            onClick={() => choose('all')}
            className="rounded-full bg-zinc-950 px-8 py-3 text-sm font-bold text-[#ffd900] transition hover:bg-zinc-800"
          >
            {t('acceptAll')}
          </button>
        </div>
      </div>
    </div>
  );
}
