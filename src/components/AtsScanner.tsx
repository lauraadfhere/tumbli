'use client';

import {useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link, useRouter} from '@/i18n/navigation';
import {useEffect} from 'react';
import Parse, {initParse} from '@/lib/parse';
import Wordmark from './Wordmark';
import Spinner from './Spinner';
import {analyze, type EngineReport} from '@/lib/engine';

type Phase = 'idle' | 'running' | 'done' | 'error';

const inputClass =
  'w-full rounded-xl border-2 border-zinc-900/85 bg-white px-3 py-2 text-sm font-medium text-zinc-900 placeholder:font-normal placeholder:text-zinc-400 outline-none transition focus:border-[#027564] focus:ring-4 focus:ring-[#027564]/15';

const SEV_STYLE = {
  high: 'border-red-300 bg-red-50 text-red-800',
  medium: 'border-amber-300 bg-amber-50 text-amber-800',
  low: 'border-zinc-200 bg-zinc-50 text-zinc-600',
} as const;

function Bar({value, accent}: {value: number; accent: string}) {
  return (
    <div className="h-2 w-full bg-zinc-200">
      <div className="h-full transition-all duration-700" style={{width: `${value}%`, background: accent}} />
    </div>
  );
}

function scoreColor(s: number) {
  return s >= 70 ? '#027564' : s >= 45 ? '#b45309' : '#b91c1c';
}

export default function AtsScanner() {
  const t = useTranslations('AtsCheck');
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [jd, setJd] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [report, setReport] = useState<EngineReport | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    initParse();
    if (!Parse.User.current()) router.replace('/login');
  }, [router]);

  async function run() {
    if (!file) return;
    setPhase('running');
    setReport(null);
    try {
      const r = await analyze(file, jd);
      setReport(r);
      setPhase('done');
    } catch {
      setPhase('error');
    }
  }

  const stages: {n: number; key: string; ms?: number}[] = [
    {n: 1, key: 'stageIngest', ms: report?.stageMs.ingest},
    {n: 2, key: 'stageSegment', ms: report?.stageMs.segment},
    {n: 3, key: 'stageExtract', ms: report?.stageMs.extract},
    {n: 4, key: 'stageMatch', ms: report?.stageMs.match},
    {n: 5, key: 'stageScore'},
  ];

  const comps = report
    ? [
        {key: 'kw', label: t('compKeyword'), w: '40%', v: report.components.keyword, accent: '#3b5bff'},
        {key: 'se', label: t('compSemantic'), w: '30%', v: report.components.semantic, accent: '#7c3aed'},
        {key: 'fo', label: t('compFormat'), w: '15%', v: report.components.format, accent: '#0ea5e9'},
        {key: 'ex', label: t('compExperience'), w: '15%', v: report.components.experience, accent: '#027564'},
      ]
    : [];

  return (
    <div className="flex min-h-screen flex-col bg-zinc-100">
      <header className="flex items-center gap-4 bg-[#3a2a1c] px-4 py-2.5 text-white">
        <Link href="/app" aria-label={t('back')} className="text-zinc-400 transition hover:text-[#ffd900]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
        <Wordmark dark size="text-base" />
        <span className="font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-white/70">{t('pageTitle')}</span>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-6 py-8 lg:grid-cols-[400px_1fr]">
        {/* Input column */}
        <div className="space-y-4">
          <div className="rounded-xl border-2 border-zinc-950 bg-white p-5">
            <h1 className="font-alt text-lg font-bold text-zinc-950">{t('heading')}</h1>
            <p className="mt-1 text-xs leading-5 text-zinc-500">{t('sub')}</p>

            <button
              onClick={() => inputRef.current?.click()}
              className="mt-4 flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-zinc-400 px-4 py-6 text-center transition hover:border-[#027564] hover:bg-[#027564]/5"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#027564" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 16V4m0 0 4 4m-4-4-4 4" />
                <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
              </svg>
              <span className="text-sm font-semibold text-zinc-900">
                {file ? file.name : t('uploadCta')}
              </span>
              <span className="text-[11px] text-zinc-400">{t('uploadHint')}</span>
            </button>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,.txt,.md"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />

            <label className="mb-1 mt-4 block text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-900">
              {t('jdLabel')}
            </label>
            <textarea
              className={`${inputClass} min-h-44 resize-y leading-6`}
              placeholder={t('jdPlaceholder')}
              value={jd}
              onChange={(e) => setJd(e.target.value)}
            />
            <p className="mt-1 text-[11px] text-zinc-400">{t('jdHint')}</p>

            <button
              onClick={run}
              disabled={!file || phase === 'running'}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-3 text-sm font-bold text-[#ffd900] transition hover:bg-zinc-800 disabled:opacity-40"
            >
              {phase === 'running' ? (
                <>
                  <Spinner className="h-5 w-5" />
                  {t('running')}
                </>
              ) : (
                t('analyze')
              )}
            </button>
            {phase === 'error' && <p className="mt-2 text-xs text-red-600">{t('error')}</p>}
          </div>
        </div>

        {/* Results column */}
        <div>
          {!report && phase !== 'running' && (
            <div className="flex h-full min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 text-center">
              <p className="font-alt text-lg text-zinc-400">{t('emptyTitle')}</p>
              <p className="mt-1 max-w-xs text-xs text-zinc-400">{t('emptyHint')}</p>
            </div>
          )}

          {phase === 'running' && (
            <div className="space-y-2">
              {stages.map((s) => (
                <div key={s.n} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3">
                  <Spinner className="h-4 w-4" />
                  <span className="text-sm font-medium text-zinc-700">
                    {s.n}. {t(s.key)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {report && (
            <div className="space-y-4">
              {/* Score */}
              <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
                <div className="flex flex-col items-center justify-center rounded-xl border-2 border-zinc-950 bg-white p-5">
                  <span className="font-alt text-5xl font-bold" style={{color: scoreColor(report.score)}}>
                    {report.score}
                  </span>
                  <span className="mt-1 text-[11px] font-bold uppercase tracking-[0.1em] text-zinc-500">
                    {t('atsScore')}
                  </span>
                  <span className="mt-1 text-[10px] text-zinc-400">
                    {report.ingestion.format.toUpperCase()} · {report.ingestion.pages}p · {report.ingestion.chars}ch
                    {report.ingestion.ocrUsed ? ' · OCR' : ''}
                  </span>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-5">
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-zinc-500">
                    {t('breakdown')}
                  </p>
                  <div className="space-y-3">
                    {comps.map((c) => (
                      <div key={c.key}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="font-medium text-zinc-700">
                            {c.label} <span className="text-zinc-400">· {c.w}</span>
                          </span>
                          <span className="font-bold text-zinc-900">{c.v}</span>
                        </div>
                        <Bar value={c.v} accent={c.accent} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pipeline viz */}
              <div className="rounded-xl border border-zinc-200 bg-white p-5">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-zinc-500">
                  {t('pipeline')}
                </p>
                <div className="space-y-2">
                  {stages.map((s) => (
                    <div key={s.n} className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2">
                      <span className="flex items-center gap-2.5 text-xs font-medium text-zinc-700">
                        <span className="flex h-5 w-5 items-center justify-center rounded-xl bg-[#027564] text-[10px] font-bold text-white">
                          {s.n}
                        </span>
                        {t(s.key)}
                      </span>
                      {s.ms !== undefined && <span className="text-[10px] text-zinc-400">{s.ms}ms</span>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Entities + sections */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-zinc-200 bg-white p-5">
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-zinc-500">
                    {t('entities')}
                  </p>
                  <dl className="space-y-1.5 text-xs">
                    {[
                      ['name', report.entities.name],
                      ['email', report.entities.email],
                      ['phone', report.entities.phone],
                      ['years', report.entities.yearsOfExperience ? `${report.entities.yearsOfExperience}` : ''],
                      ['seniority', report.entities.seniority !== 'unknown' ? report.entities.seniority : ''],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-3">
                        <dt className="text-zinc-400">{t(`ent_${k}`)}</dt>
                        <dd className={`truncate font-medium ${v ? 'text-zinc-900' : 'text-zinc-300'}`}>{v || '—'}</dd>
                      </div>
                    ))}
                  </dl>
                  {report.entities.skills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {report.entities.skills.slice(0, 12).map((s) => (
                        <span key={s} className="rounded-xl border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] font-medium text-zinc-700">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-5">
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-zinc-500">
                    {t('sectionsFound')}
                  </p>
                  <div className="space-y-1.5">
                    {(['contact','summary','experience','education','skills'] as const).map((k) => {
                      const s = report.sections.find((x) => x.kind === k);
                      return (
                        <div key={k} className="flex items-center justify-between text-xs">
                          <span className="text-zinc-600">{t(`sec_${k}`)}</span>
                          {s ? (
                            <span className={`font-semibold ${s.confidence >= 0.5 ? 'text-[#027564]' : 'text-amber-600'}`}>
                              {s.lines.length} {t('lines')} · {Math.round(s.confidence * 100)}%
                            </span>
                          ) : (
                            <span className="text-zinc-300">{t('notFound')}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {report.match && (
                    <div className="mt-4 border-t border-zinc-100 pt-3">
                      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-zinc-400">
                        {t('matched')}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {report.match.matched.map((s) => (
                          <span key={s} className="rounded-xl bg-[#027564]/10 px-2 py-0.5 text-[10px] font-semibold text-[#027564]">
                            {s}
                          </span>
                        ))}
                      </div>
                      {report.match.missing.length > 0 && (
                        <>
                          <p className="mb-1.5 mt-3 text-[10px] font-bold uppercase tracking-[0.08em] text-zinc-400">
                            {t('missing')}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {report.match.missing.map((s) => (
                              <span key={s} className="rounded-xl bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                                {s}
                              </span>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Feedback */}
              <div className="rounded-xl border border-zinc-200 bg-white p-5">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-zinc-500">
                  {t('feedback')}
                </p>
                <ul className="space-y-2">
                  {report.feedback.map((f, i) => (
                    <li key={i} className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-xs leading-5 ${SEV_STYLE[f.severity]}`}>
                      <span className="mt-0.5 font-bold">{f.severity === 'high' ? '!' : '•'}</span>
                      <span>
                        {t(`fb_${f.key}`)}
                        {f.detail ? <strong className="font-semibold"> — {f.detail}</strong> : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
