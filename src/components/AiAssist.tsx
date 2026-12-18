'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {generateBullet, generateSummary, AI_EXAMPLES_BULLETS, AI_EXAMPLES_SUMMARY} from '@/lib/ats';
import type {CvData} from '@/lib/cv';

const FREE_GENERATIONS = 3;

interface Generated {
  original: string;
  result: string;
}

export default function AiAssist({
  mode,
  data,
  onInsert,
}: {
  mode: 'bullet' | 'summary';
  data: CvData;
  onInsert: (text: string) => void;
}) {
  const t = useTranslations('Editor');
  const [input, setInput] = useState('');
  const [remaining, setRemaining] = useState(FREE_GENERATIONS);
  const [results, setResults] = useState<Generated[]>([]);
  const examples = mode === 'bullet' ? AI_EXAMPLES_BULLETS : AI_EXAMPLES_SUMMARY;

  function run() {
    const raw = input.trim();
    if (!raw || remaining <= 0) return;
    const result =
      mode === 'bullet'
        ? generateBullet(raw)
        : generateSummary(raw || data.basics.headline, data.skills);
    if (!result) return;
    setResults((r) => [{original: raw, result}, ...r].slice(0, 3));
    setRemaining((n) => n - 1);
    setInput('');
  }

  return (
    <div className="rounded-none border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50/60 p-4">
      <div className="flex items-center gap-2">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" aria-hidden="true">
          <path d="m12 3 1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3Z" />
          <path d="M19 15l.9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9L19 15Z" />
        </svg>
        <h3 className="font-alt text-sm font-medium text-zinc-950">{t('aiTitle')}</h3>
      </div>
      <p className="mt-1.5 text-xs leading-5 text-zinc-600">{t('aiSub')}</p>

      <div className="mt-3 rounded border border-zinc-200 bg-white p-2">
        <textarea
          className="w-full resize-none bg-transparent px-1.5 py-1 text-sm text-zinc-900 placeholder-zinc-400 outline-none"
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('aiPlaceholder')}
        />
        <div className="flex items-center justify-between px-1 pb-0.5">
          <span className="text-[11px] italic text-zinc-400">
            {t('aiRemaining', {n: remaining})}
          </span>
          <button
            type="button"
            onClick={run}
            disabled={!input.trim() || remaining <= 0}
            className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-700 to-indigo-600 px-3.5 py-1.5 font-ui text-[11px] font-bold uppercase tracking-wide text-white shadow-sm transition hover:from-violet-800 hover:to-indigo-700 disabled:opacity-40"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="m12 3 1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3Z" />
            </svg>
            {t('aiGenerate')}
          </button>
        </div>
      </div>

      <p className="mt-3 text-xs font-semibold text-zinc-700">{t('aiTryExamples')}</p>
      <ul className="mt-2 space-y-1.5">
        {examples.map((ex) => (
          <li
            key={ex}
            className="flex items-center justify-between gap-3 rounded border border-zinc-200/80 bg-white/80 px-3 py-2"
          >
            <span className="text-xs italic leading-4 text-zinc-600">{ex}</span>
            <button
              type="button"
              onClick={() => setInput(ex)}
              className="shrink-0 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              {t('aiEnhance')}
            </button>
          </li>
        ))}
      </ul>

      {results.length > 0 && (
        <div className="mt-4 space-y-3 border-t border-violet-200/70 pt-4">
          {results.map((r, i) => (
            <div key={i} className="rounded border border-zinc-200 bg-white p-3 shadow-sm">
              <span className="rounded-full border border-zinc-300 px-2 py-0.5 text-[10px] font-semibold text-zinc-500">
                {t('aiOriginal')}
              </span>
              <p className="mt-1.5 text-xs leading-5 text-zinc-500">{r.original}</p>
              <span className="mt-2 inline-block rounded-full border border-violet-300 px-2 py-0.5 text-[10px] font-semibold text-violet-600">
                {t('aiGenerated')}
              </span>
              <p className="mt-1.5 text-xs leading-5 text-zinc-800">{r.result}</p>
              <button
                type="button"
                onClick={() => onInsert(r.result)}
                className="mt-2 font-ui text-[10px] font-bold uppercase tracking-[0.08em] text-[#027564] hover:underline"
              >
                {t('aiInsert')} →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
