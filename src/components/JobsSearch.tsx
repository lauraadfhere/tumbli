'use client';

import {useEffect, useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import Parse, {initParse} from '@/lib/parse';
import Spinner from './Spinner';

type JobRow = {
  id: string;
  title: string;
  companyName: string;
  logoUrl?: string;
  location: string;
  remote: boolean;
  type: string;
  salary: string;
  tags: string[];
  createdAt?: Date;
  featured: boolean;
};

const FIELDS: {tag: string; key: string; icon: React.ReactNode}[] = [
  {tag: 'Engineering', key: 'fldEng', icon: <><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.8 2.8-2.1-.5-.5-2.1 2.4-3.2z" /></>},
  {tag: 'Design', key: 'fldDesign', icon: <><path d="M12 19l7-7 3 3-7 7-3-3z" /><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" /></>},
  {tag: 'Data & AI', key: 'fldData', icon: <><path d="M12 3v18M12 3l-4 4M12 3l4 4" /><path d="M4 14l4 4-4 4M20 14l-4 4 4 4" /></>},
  {tag: 'Product', key: 'fldProd', icon: <><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></>},
  {tag: 'Marketing', key: 'fldMkt', icon: <><path d="M3 11l18-8-8 18-2-8-8-2z" /><path d="M11 13l6-6" /></>},
  {tag: 'Sales', key: 'fldSales', icon: <><path d="M12 20V10M18 20V4M6 20v-4" /></>},
  {tag: 'Finance', key: 'fldFin', icon: <><path d="M3 21h18" /><path d="M3 10h18" /><path d="M5 6l7-3 7 3v4H5V6z" /><path d="M6 10v11M10 10v11M14 10v11M18 10v11" /></>},
  {tag: 'Healthcare', key: 'fldHealth', icon: <><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></>},
  {tag: 'People & Ops', key: 'fldOps', icon: <><circle cx="9" cy="8" r="4" /><path d="M2 21c0-4 3-7 7-7s7 3 7 7" /><path d="M17 4.5a4 4 0 0 1 0 7" /></>},
  {tag: 'Customer Support', key: 'fldSup', icon: <><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.6 0-3.1-.4-4.4-1.2L3 20l1.2-5.1A8.5 8.5 0 1 1 21 11.5z" /></>},
];

const LOGO_HUES = ['#1d4ed8', '#027564', '#b45309', '#7c3aed', '#db2777', '#0891b2', '#65a30d', '#ea580c'];
const hue = (name: string) => LOGO_HUES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % LOGO_HUES.length];

function daysAgo(d?: Date) {
  if (!d) return '';
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  return days <= 0 ? 'today' : `${days}d`;
}

export default function JobsSearch() {
  const t = useTranslations('Jobs');
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [kw, setKw] = useState('');
  const [loc, setLoc] = useState('');
  const [query, setQuery] = useState({kw: '', loc: ''});

  useEffect(() => {
    initParse();
    const q = new Parse.Query('Job');
    q.equalTo('status', 'open');
    q.equalTo('moderationStatus', 'approved');
    q.descending('createdAt');
    q.limit(80);
    q.include('company');
    q.find()
      .then((rows) =>
        setJobs(
          rows.map((j) => {
            const co = j.get('company') as Parse.Object | undefined;
            const cur = (j.get('salaryCurrency') as string) || '';
            const lo = j.get('salaryMin') as number | undefined;
            const hi = j.get('salaryMax') as number | undefined;
            return {
              id: j.id!,
              title: (j.get('title') as string) || '—',
              companyName: (co?.get('name') as string) || '',
              logoUrl: co?.get('logoUrl') as string | undefined,
              location: (j.get('location') as string) || '',
              remote: !!j.get('remote'),
              type: (j.get('type') as string) || '',
              salary: lo && hi ? `${cur}${lo.toLocaleString()} – ${cur}${hi.toLocaleString()}` : '',
              tags: (j.get('tags') as string[]) || [],
              createdAt: j.createdAt,
              featured: !!j.get('featured'),
            };
          }),
        ),
      )
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, []);

  const results = useMemo(() => {
    const k = query.kw.trim().toLowerCase();
    const l = query.loc.trim().toLowerCase();
    return jobs.filter((j) => {
      const inKw = !k || [j.title, j.companyName, ...j.tags].join(' ').toLowerCase().includes(k);
      const inLoc = !l || (l === 'remote' && j.remote) || j.location.toLowerCase().includes(l);
      return inKw && inLoc;
    });
  }, [jobs, query]);

  const fieldCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const j of jobs) {
      const f = j.tags[0];
      if (f) map.set(f, (map.get(f) ?? 0) + 1);
    }
    return map;
  }, [jobs]);

  function search(e?: React.FormEvent) {
    e?.preventDefault();
    setQuery({kw, loc});
    document.getElementById('jobs-results')?.scrollIntoView({behavior: 'smooth'});
  }

  function pickField(tag: string) {
    setKw(tag);
    setLoc('');
    setQuery({kw: tag, loc: ''});
    document.getElementById('jobs-results')?.scrollIntoView({behavior: 'smooth'});
  }



  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Indeed-style top — left-aligned heading + labeled search + browse by industry */}
      <section className="border-b border-zinc-200 bg-white pt-16 [font-family:Arial,Helvetica,sans-serif]">
        <div className="mx-auto max-w-3xl px-6 pb-16 pt-10">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            {t('heroTitle')}
          </h1>
          <p className="mt-2 text-base text-zinc-500">{t('heroSub')}</p>

          {/* Labeled search row — Indeed exact layout */}
          <form onSubmit={search} className="mt-6">
            <label htmlFor="jobs-kw" className="mb-1.5 block text-sm font-bold text-zinc-800">
              {t('kwLabel')}
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="flex flex-1 items-center gap-2 rounded-lg border border-zinc-400 bg-white px-4 py-3 transition focus-within:border-zinc-950 focus-within:ring-2 focus-within:ring-[#ffd900]/50">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  id="jobs-kw"
                  value={kw}
                  onChange={(e) => setKw(e.target.value)}
                  placeholder={t('kwPlaceholder')}
                  className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
                />
              </label>
              <label className="flex flex-1 items-center gap-2 rounded-lg border border-zinc-400 bg-white px-4 py-3 transition focus-within:border-zinc-950 focus-within:ring-2 focus-within:ring-[#ffd900]/50">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
                </svg>
                <input
                  value={loc}
                  onChange={(e) => setLoc(e.target.value)}
                  placeholder={t('locPlaceholder')}
                  className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
                />
              </label>
              <button
                type="submit"
                className="rounded-lg bg-zinc-950 px-8 py-3 text-sm font-bold text-[#ffd900] transition hover:bg-zinc-800"
              >
                {t('searchBtn')}
              </button>
            </div>
          </form>

          <p className="mt-4 text-sm text-zinc-500">
            {t('hiring')}{' '}
            <Link href="/signup" className="font-semibold text-zinc-950 underline underline-offset-2 hover:decoration-[#ffd900] hover:decoration-2">
              {t('postAJob')} →
            </Link>
          </p>

          {/* Browse jobs by industry — Indeed card grid */}
          <h2 className="mt-12 text-xl font-bold text-zinc-900">{t('fieldsTitle')}</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {FIELDS.map((f) => {
              const n = fieldCounts.get(f.tag) ?? 0;
              return (
                <button
                  key={f.tag}
                  type="button"
                  onClick={() => pickField(f.tag)}
                  className="group flex flex-col items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-6 text-center transition hover:border-zinc-950 hover:shadow-[4px_4px_0_#ffd900]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#ffd900] text-zinc-950">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {f.icon}
                    </svg>
                  </span>
                  <span className="text-sm font-semibold text-zinc-900">{t(f.key)}</span>
                  <span className="text-xs text-zinc-500">{loading ? '…' : t('openJobs', {n})}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Results */}
      <section id="jobs-results" className="scroll-mt-20">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-bold uppercase tracking-[0.1em] text-zinc-900">{t('latest')}</h2>
            {!loading && <p className="text-xs text-zinc-400">{t('count', {n: results.length})}</p>}
          </div>

          {loading ? (
            <div className="flex justify-center py-16"><Spinner className="h-8 w-8" /></div>
          ) : results.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500">
              {t('noResults')}
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-zinc-100 overflow-hidden rounded-lg border border-zinc-200 bg-white">
              {results.map((j) => (
                <li key={j.id}>
                  <Link href={`/jobs/${j.id}`} className="group flex items-center gap-4 px-5 py-4 transition hover:bg-zinc-50">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg text-sm font-bold text-white"
                      style={{backgroundColor: j.logoUrl ? 'transparent' : hue(j.companyName || '?')}}
                    >
                      {j.logoUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={j.logoUrl} alt="" className="h-full w-full rounded-lg object-cover" />
                      ) : (
                        (j.companyName || '?')[0].toUpperCase()
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-zinc-950 group-hover:underline">
                        {j.title}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-zinc-500">
                        {[j.companyName, j.location, j.remote ? t('remoteTag') : ''].filter(Boolean).join(' · ')}
                      </span>
                      {j.salary && <span className="mt-0.5 block text-xs font-medium text-zinc-600">{j.salary}</span>}
                    </span>
                    {j.featured && (
                      <span className="shrink-0 rounded-full bg-[#ffd900]/30 px-2 py-0.5 text-[10px] font-bold uppercase text-zinc-700">
                        {t('promoted')}
                      </span>
                    )}
                    <span className="shrink-0 rounded-full border border-zinc-200 px-2.5 py-1 text-[11px] font-medium text-zinc-500">
                      {j.type}
                    </span>
                    <span className="hidden w-10 shrink-0 text-end text-[11px] text-zinc-400 sm:block">{daysAgo(j.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-8 text-center text-xs text-zinc-400">
            {t('signInHint')}{' '}
            <Link href="/signup" className="font-bold text-zinc-950 underline decoration-[#ffd900] decoration-2 underline-offset-2">
              {t('signInLink')}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
