'use client';

import {useEffect, useRef, useState, useTransition} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {usePathname, useRouter} from '@/i18n/navigation';
import {routing} from '@/i18n/routing';
import Spinner from './Spinner';

const localeNames: Record<string, string> = {
  en: 'English',
  es: 'Español',
  de: 'Deutsch',
  fr: 'Français',
  ar: 'العربية',
};

export default function LanguageSwitcher({dark = false}: {dark?: boolean}) {
  const t = useTranslations('LanguageSwitcher');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  function switchLocale(nextLocale: string) {
    setOpen(false);
    if (nextLocale === locale) return;
    startTransition(() => {
      router.replace(pathname, {locale: nextLocale});
    });
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={t('label')}
        aria-expanded={open}
        className={`flex items-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-ui font-semibold uppercase tracking-wide transition-colors ${
          dark
            ? 'text-zinc-300 hover:text-white'
            : 'text-zinc-600 hover:text-zinc-900'
        }`}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        {locale}
        <svg
          width="8"
          height="6"
          viewBox="0 0 10 7"
          fill="#027564"
          aria-hidden="true"
          className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        >
          <path d="M5 7 0 0h10z" />
        </svg>
      </button>
      {open && (
        <div className="absolute end-0 top-full z-50 mt-2.5">
          {/* triangle pointer */}
          <span className="absolute -top-1 end-4 z-10 h-2.5 w-2.5 rotate-45 border-l border-t border-zinc-200 bg-white" />
          <div className="w-44 overflow-hidden rounded border border-zinc-200 bg-white py-1 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)]">
            {routing.locales.map((l) => (
              <button
                key={l}
                onClick={() => switchLocale(l)}
                className={`flex w-full items-center justify-between px-3.5 py-2 text-start text-sm transition-colors ${
                  l === locale
                    ? 'font-medium text-zinc-900'
                    : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="w-6 text-[11px] font-ui font-semibold uppercase text-zinc-400">
                    {l}
                  </span>
                  {localeNames[l] ?? l}
                </span>
                {l === locale && (
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#027564"
                    strokeWidth="2.5"
                    aria-hidden="true"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
      {isPending && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/80 backdrop-blur-[2px]">
          <Spinner className="h-16 w-16 text-[#027564]" />
        </div>
      )}
    </div>
  );
}
