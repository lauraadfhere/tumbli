'use client';

import {useEffect, useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link, useRouter} from '@/i18n/navigation';
import Parse, {initParse} from '@/lib/parse';
import {logOut} from '@/lib/auth';
import {listNotifications, markAllRead, pushNotification} from '@/lib/notify';
import {getPoints, POST_JOB_COST} from '@/lib/points';
import Wordmark from './Wordmark';
import LanguageSwitcher from './LanguageSwitcher';
import CvDocument from './CvDocument';
import Spinner from './Spinner';
import {normalizeCvData, type CvData} from '@/lib/cv';
import {TalentTab, TalentPool} from './Talent';

interface CvRow {
  id: string;
  title: string;
  templateId: string;
  data: CvData;
  updatedAt?: Date;
}

/** LinkedIn-style company logo tile — deterministic hue from the name. */
export function CompanyLogo({name, size = 'md'}: {name?: string; size?: 'md' | 'lg'}) {
  const n = (name || '?').trim();
  let h = 0;
  for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 360;
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-lg font-bold text-white ${
        size === 'lg' ? 'h-14 w-14 text-xl' : 'h-10 w-10 text-sm'
      }`}
      style={{backgroundColor: `hsl(${h} 62% 38%)`}}
      aria-hidden="true"
    >
      {n[0]?.toUpperCase() ?? '?'}
    </span>
  );
}

export default function Dashboard() {
  const t = useTranslations('Dashboard');
  const tn = useTranslations('Nav');
  const tp = useTranslations('Profile');
  const tf = useTranslations('Footer');
  const router = useRouter();
  const [user, setUser] = useState<Parse.User | null>(null);
  const [checking, setChecking] = useState(true);
  const [cvs, setCvs] = useState<CvRow[]>([]);
  const [loadingCvs, setLoadingCvs] = useState(true);
  const [mode, setMode] = useState<'builder' | 'seeker'>('builder');
  const [jobs, setJobs] = useState<Parse.Object[]>([]);
  const [myJobs, setMyJobs] = useState<Parse.Object[]>([]);
  const [applications, setApplications] = useState<Parse.Object[]>([]);
  const [savedJobs, setSavedJobs] = useState<Parse.Object[]>([]);
  const isEmployer = user?.get('accountType') === 'employer';

  const [searchTab, setSearchTab] = useState<'search' | 'saved' | 'applied' | 'talent' | 'prep'>('search');
  const [what, setWhat] = useState('');
  const [where, setWhere] = useState('');
  const [searched, setSearched] = useState(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'newest'>('relevance');
  const [distance, setDistance] = useState<'any' | '25'>('25');
  const [time, setTime] = useState<'any' | 'day' | 'week'>('any');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [insightsOpen, setInsightsOpen] = useState(true);
  const [nowTs, setNowTs] = useState(0);
  const [notifs, setNotifs] = useState<Parse.Object[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [applying, setApplying] = useState(false);
  const [points, setPoints] = useState<number | null>(null);
  const [applyFor, setApplyFor] = useState<Parse.Object | null>(null);
  const [applyCvId, setApplyCvId] = useState('');
  const [applyClId, setApplyClId] = useState('');
  const [cls, setCls] = useState<Parse.Object[]>([]);
  const [cvFileName, setCvFileName] = useState('');
  const [cvFileUrl, setCvFileUrl] = useState('');
  const [uploadingCv, setUploadingCv] = useState(false);

  useEffect(() => {
    initParse();
    const u = Parse.User.current();
    if (!u) {
      router.replace('/login');
      return;
    }
    const timer = setTimeout(() => {
      setUser(u);
      setChecking(false);
      setNowTs(Date.now());
      if (u.get('accountType') === 'employer') {
        setMode('seeker');
        getPoints(u).then(({balance}) => setPoints(balance)).catch(() => {});
      }
    }, 0);

    const query = new Parse.Query('CV');
    query.equalTo('owner', u);
    query.descending('updatedAt');
    query
      .find()
      .then((results) => {
        setCvs(
          results.map((cv) => ({
            id: cv.id!,
            title: cv.get('title') || 'Untitled',
            templateId: cv.get('templateId') || 'classic',
            data: normalizeCvData(cv.get('data') as CvData | undefined, cv.get('templateId') || 'classic'),
            updatedAt: cv.updatedAt,
          })),
        );
      })
      .catch(() => setCvs([]))
      .finally(() => setLoadingCvs(false));

    const employer = u.get('accountType') === 'employer';
    const jobsQuery = new Parse.Query('Job');
    if (employer) jobsQuery.equalTo('postedBy', u);
    else jobsQuery.equalTo('status', 'open');
    jobsQuery.descending('createdAt').limit(5);
    jobsQuery
      .find()
      .then((res) => (employer ? setMyJobs(res) : setJobs(res)))
      .catch(() => (employer ? setMyJobs([]) : setJobs([])));

    const appsQuery = new Parse.Query('Application');
    appsQuery.equalTo('candidate', u);
    appsQuery.descending('createdAt');
    appsQuery.include('job');
    appsQuery.find().then(setApplications).catch(() => setApplications([]));

    const savedQuery = new Parse.Query('SavedJob');
    savedQuery.equalTo('user', u);
    savedQuery.descending('createdAt');
    savedQuery.include('job');
    savedQuery.limit(5);
    savedQuery.find().then(setSavedJobs).catch(() => setSavedJobs([]));

    const clQuery = new Parse.Query('CoverLetter');
    clQuery.equalTo('owner', u);
    clQuery.descending('updatedAt');
    clQuery.find().then(setCls).catch(() => setCls([]));

    listNotifications(u).then(setNotifs).catch(() => setNotifs([]));

    return () => clearTimeout(timer);
  }, [router]);

  /** Jobs scored against the primary CV's skills + headline — top matches for the suggestions band. */
  const cvMatches = useMemo(() => {
    const primary = cvs[0];
    if (!primary) return [] as {j: Parse.Object; score: number}[];
    const tokens = new Set(
      [...primary.data.skills, primary.data.basics.headline, ...primary.data.experience.map((e) => e.role)]
        .join(' ')
        .toLowerCase()
        .split(/[^a-z0-9+#.]+/)
        .filter((w) => w.length > 2),
    );
    return jobs
      .map((j) => {
        const hay = `${j.get('title') || ''} ${j.get('description') || ''} ${(j.get('tags') || []).join(' ')}`.toLowerCase();
        let score = 0;
        tokens.forEach((tk) => {
          if (hay.includes(tk)) score += 1;
        });
        return {j, score};
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || (b.j.createdAt?.getTime() ?? 0) - (a.j.createdAt?.getTime() ?? 0))
      .slice(0, 4);
  }, [cvs, jobs]);

  const {sortedJobs, selected} = useMemo(() => {
    const now = nowTs;
    const filtered = jobs.filter((j) => {
      const hay = `${j.get('title') || ''} ${j.get('description') || ''} ${(j.get('tags') || []).join(' ')}`.toLowerCase();
      const loc = (j.get('location') || '').toLowerCase();
      const okWhat = !what.trim() || what.trim().toLowerCase().split(/\s+/).some((w) => hay.includes(w));
      const okWhere = !where.trim() || loc.includes(where.trim().toLowerCase());
      const ageMs = now - (j.createdAt ? new Date(j.createdAt).getTime() : now);
      const okTime = time === 'any' || (time === 'day' ? ageMs <= 864e5 : ageMs <= 7 * 864e5);
      return okWhat && okWhere && okTime;
    });
    const sorted = sortBy === 'newest'
      ? [...filtered].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      : filtered;
    return {
      sortedJobs: sorted,
      selected: jobs.find((j) => j.id === selectedId) ?? sorted[0] ?? null,
    };
  }, [jobs, what, where, time, sortBy, selectedId, nowTs]);

  const daysAgo = (d?: Date) => {
    if (!d || !nowTs) return '';
    const n = Math.floor((nowTs - new Date(d).getTime()) / 864e5);
    return n <= 0 ? t('postedToday') : t('postedAgo', {n});
  };

  const unreadCount = notifs.filter((n) => !n.get('readAt')).length;

  function openApply(job: Parse.Object) {
    setApplyFor(job);
    setApplyCvId(primary?.id ?? '');
    setApplyClId('');
    setCvFileName('');
    setCvFileUrl('');
  }

  async function uploadCvFile(file: File) {
    if (!user) return;
    setUploadingCv(true);
    try {
      const res = await fetch('/api/storage/upload-url', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({
          sessionToken: user.getSessionToken(),
          fileName: file.name,
          contentType: file.type || 'application/octet-stream',
        }),
      });
      if (!res.ok) return;
      const {uploadUrl, authorizationToken, fileName: b2Name, bucketName} = await res.json();
      const up = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          Authorization: authorizationToken,
          'X-Bz-File-Name': encodeURIComponent(b2Name),
          'Content-Type': file.type || 'b2/x-auto',
          'X-Bz-Content-Sha1': 'do_not_verify',
        },
        body: file,
      });
      if (up.ok) {
        setCvFileUrl(`/file/${bucketName}/${b2Name}`);
        setCvFileName(file.name);
        setApplyCvId('');
      }
    } finally {
      setUploadingCv(false);
    }
  }

  async function confirmApply() {
    const job = applyFor;
    if (!user || !job || applying) return;
    setApplying(true);
    try {
      const app = new Parse.Object('Application');
      app.set('job', job);
      app.set('candidate', user);
      if (applyCvId) app.set('cv', new Parse.Object('CV', {id: applyCvId}));
      if (cvFileUrl) app.set('cvPdfUrl', cvFileUrl);
      if (applyClId) app.set('coverLetter', applyClId);
      app.set('status', 'applied');
      app.set('stage', 'new');
      app.set('source', 'platform');
      const acl = new Parse.ACL(user);
      const poster = job.get('postedBy') as Parse.User | undefined;
      if (poster?.id) acl.setReadAccess(poster.id, true);
      app.setACL(acl);
      await app.save();
      setApplications((prev) => [app, ...prev]);

      const jobTitle = job.get('title') || '';
      await pushNotification(user, 'applied', jobTitle);
      if (poster?.id) await pushNotification(poster, 'newApplication', jobTitle);
      setNotifs(await listNotifications(user));
      setApplyFor(null);
    } catch {
      // duplicate or CLP-denied — leave state as is
    } finally {
      setApplying(false);
    }
  }

  async function handleLogout() {
    await logOut();
    router.push('/');
  }

  if (checking || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  const primary = cvs[0] ?? null;

  const navLinks = [
    {href: '/app', label: t('navHome')},
    {href: '/app/cover-letter', label: t('coverLetter')},
    {href: '/app/ats-check', label: t('atsCheck')},
    {href: '/pricing', label: tf('pricing')},
  ];

  return (
    <div className="flex min-h-screen flex-col bg-zinc-100">
      {/* Brand yellow chrome */}
      <header className="sticky top-0 z-40 border-b-2 border-zinc-950/10 bg-[#ffd900]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Link href="/" aria-label="Risette home" className="text-zinc-950">
              <Wordmark />
            </Link>
            {/* Mode switcher — CV Builder / Job Seeker */}
            <div className="hidden items-center rounded-full bg-black/10 p-0.5 sm:flex">
              {(['builder', 'seeker'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    mode === m ? 'bg-zinc-950 text-[#ffd900]' : 'text-zinc-900/60 hover:text-zinc-950'
                  }`}
                >
                  {m === 'builder' ? t('modeBuilder') : t('modeSeeker')}
                </button>
              ))}
            </div>
            <nav className="hidden items-center gap-6 md:flex">
              {navLinks.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  className="group relative py-1 font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-800/70 transition-colors hover:text-zinc-950"
                >
                  {l.label}
                  <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-zinc-950 opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              ))}
              <button
                onClick={() => { setMode('seeker'); setSearchTab('search'); }}
                className="group relative py-1 font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-800/70 transition-colors hover:text-zinc-950"
              >
                {t('navJobs')}
                <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-zinc-950 opacity-0 transition-opacity group-hover:opacity-100" />
              </button>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="flex h-9 w-9 items-center justify-center text-zinc-900/70 transition hover:text-zinc-950"
                aria-label={t('notifTitle')}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />
                </svg>
              </button>
              {notifOpen && (
                <>
                  <button
                    aria-hidden="true"
                    className="fixed inset-0 z-10 cursor-default"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 top-11 z-20 w-80 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-[0_24px_60px_-16px_rgba(0,0,0,0.3)]">
                    <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
                      <span className="font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-900">
                        {t('notifTitle')}
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={async () => {
                            await markAllRead(notifs);
                            setNotifs((prev) => prev.map((n) => { n.set('readAt', new Date()); return n; }));
                          }}
                          className="text-[11px] font-medium text-zinc-950 hover:underline"
                        >
                          {t('markAllRead')}
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 divide-y divide-zinc-100 overflow-y-auto">
                      {notifs.length === 0 ? (
                        <p className="px-4 py-6 text-center text-xs text-zinc-400">{t('notifEmpty')}</p>
                      ) : (
                        notifs.map((n) => {
                          const kind = n.get('type') as string;
                          const job = (n.get('payload') as {job?: string})?.job || '';
                          const unread = !n.get('readAt');
                          const key = kind === 'welcome' ? 'notifWelcome' : kind === 'applied' ? 'notifApplied' : kind === 'newApplication' ? 'notifNewApplication' : 'notifJobLive';
                          return (
                            <div key={n.id} className="flex items-start gap-3 px-4 py-3">
                              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${unread ? 'bg-zinc-950' : 'bg-zinc-200'}`} />
                              <div className="min-w-0">
                                <p className={`text-[13px] leading-5 ${unread ? 'font-medium text-zinc-900' : 'text-zinc-500'}`}>
                                  {kind === 'welcome' ? t(key) : t(key, {job})}
                                </p>
                                <p className="mt-0.5 text-[10px] text-zinc-400">
                                  {n.createdAt ? new Date(n.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}) : t('notifNow')}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
            <Link
              href="/app/profile"
              title={tp('profileTitle')}
              className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white text-sm font-semibold text-zinc-800 ring-2 ring-zinc-950/15 transition hover:bg-zinc-200 hover:ring-zinc-950"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={(user.get('avatarUrl') as string) || '/default-avatar.png'} alt="" className="h-full w-full object-cover" />
            </Link>
            <button
              onClick={handleLogout}
              title={tn('logout')}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/10 text-zinc-900/70 transition hover:bg-black/15 hover:text-zinc-950"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {mode === 'builder' ? (
      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-6 py-8 lg:grid-cols-[1fr_340px]">
        {/* Feed column */}
        <div>
          <h1 className="font-alt text-2xl font-medium tracking-tight text-zinc-950">
            {t('feedTitle')}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">{t('feedSub')}</p>

          <div className="mt-6 flex items-center gap-4">
            <span className="h-px flex-1 bg-zinc-200" />
            <span className="text-xs font-medium text-zinc-400">{t('today')}</span>
            <span className="h-px flex-1 bg-zinc-200" />
          </div>

          {/* Jobs card */}
          <div className="mt-4 rounded-lg border border-zinc-200 bg-white p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ffd900]/25 text-zinc-950">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="7" width="20" height="14" rx="2" />
                  <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                </svg>
              </span>
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">{t('jobsCardTitle')}</h3>
                <p className="text-xs text-zinc-400">{t('topMatch')}</p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 text-zinc-500">{t('topMatchSub')}</p>
            <Link
              href="/app"
              className="mt-3 inline-block font-ui text-xs font-bold uppercase tracking-[0.08em] text-zinc-950 hover:underline"
            >
              {t('viewAllJobs')} →
            </Link>
          </div>

          {/* Other CVs */}
          {cvs.length > 1 && (
            <div className="mt-6">
              <h3 className="font-alt text-sm font-medium text-zinc-950">{t('myCvs')}</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {cvs.slice(1).map((cv) => (
                  <Link
                    key={cv.id}
                    href={`/app/cv/${cv.id}/edit`}
                    className="rounded-lg border border-zinc-200 bg-white p-4 transition hover:border-zinc-400"
                  >
                    <div className="text-sm font-medium text-zinc-900">{cv.title}</div>
                    {cv.updatedAt && (
                      <p className="mt-1 text-xs text-zinc-400">
                        {t('lastEdited')}{' '}
                        {cv.updatedAt.toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right rail — resume card */}
        <aside className="space-y-4">
          <div className="rounded-lg border border-zinc-200 bg-white">
            <div className="border-b border-zinc-100 px-4 py-3">
              <span className="text-xs font-medium text-zinc-400">{t('resume')}</span>
            </div>
            {loadingCvs ? (
              <div className="m-4 h-64 animate-pulse rounded-lg bg-zinc-100" />
            ) : primary ? (
              <div className="p-4">
                <p className="truncate text-xs font-medium text-zinc-800">{primary.title}</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-600">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
                  </svg>
                  {t('primaryResume')}
                </p>
                <Link href={`/app/cv/${primary.id}/edit`} className="mt-3 block">
                  <div className="pointer-events-none h-64 overflow-hidden rounded-lg border border-zinc-200">
                    <div className="origin-top-left scale-[0.38] w-[263%]">
                      <CvDocument
                        data={primary.data}
                        variant={(primary.templateId as 'classic' | 'modern' | 'minimal') || 'classic'}
                      />
                    </div>
                  </div>
                </Link>
                <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-3">
                  <Link
                    href={`/app/cv/${primary.id}/edit`}
                    className="flex items-center gap-1 text-xs font-semibold text-zinc-950 hover:underline"
                  >
                    ✎ {t('edit')}
                  </Link>
                  <Link
                    href={`/app/cv/${primary.id}/edit`}
                    className="flex items-center gap-1 text-xs font-semibold text-violet-600 hover:underline"
                  >
                    ✦ {t('tailor')}
                  </Link>
                  <button
                    onClick={() => window.print()}
                    className="flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-zinc-900"
                  >
                    ⤓ {t('downloadCv')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 text-center">
                <p className="text-xs leading-5 text-zinc-400">{t('emptyCvsHint')}</p>
                <Link
                  href="/app/cv/new"
                  className="mt-3 inline-block rounded-full bg-zinc-950 px-4 py-2 font-ui text-[11px] font-bold uppercase tracking-[0.08em] text-[#ffd900] transition hover:bg-zinc-800"
                >
                  {t('newCv')}
                </Link>
              </div>
            )}
          </div>

          {primary && (
            <Link
              href="/app/cv/new"
              className="block rounded-lg border border-dashed border-zinc-300 bg-white/60 px-4 py-3 text-center text-xs font-medium text-zinc-500 transition hover:border-zinc-950 hover:text-zinc-950"
            >
              + {t('newCv')}
            </Link>
          )}

          {/* Cover letter card */}
          <Link
            href="/app/cover-letter"
            className="group block rounded-lg border border-zinc-200 bg-white transition hover:border-zinc-950"
          >
            <div className="flex items-start gap-3 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-[#ffd900]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="1" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center justify-between text-sm font-semibold text-zinc-900">
                  {t('coverLetter')}
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-zinc-950">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </p>
                <p className="mt-0.5 text-[11px] leading-4 text-zinc-500">{t('coverLetterDesc')}</p>
              </div>
            </div>
          </Link>
        </aside>
      </main>
      ) : (
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-6">
        {isEmployer ? (
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-alt text-2xl font-medium tracking-tight text-zinc-950">{t('employerTitle')}</h1>
              {points !== null && (
                <span className={`rounded-lg border-2 px-2.5 py-1 text-[11px] font-bold ${
                  points < POST_JOB_COST
                    ? 'border-red-300 bg-red-50 text-red-700'
                    : 'border-[#ffd900] bg-[#ffd900]/20 text-zinc-900'
                }`}>
                  ◈ {points} {t('pts')}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-zinc-500">{t('employerSub')}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link
                href="/app/post-job"
                className="flex items-center justify-between rounded-lg border-2 border-dashed border-zinc-300 bg-white/60 px-5 py-4 transition hover:border-zinc-950"
              >
                <span className="font-ui text-xs font-bold uppercase tracking-[0.08em] text-zinc-950">
                  + {t('postJob')}
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-[11px] font-medium text-zinc-400">
                    {t('postJobCost', {n: POST_JOB_COST})}
                  </span>
                  <span className="text-lg text-zinc-400">→</span>
                </span>
              </Link>
              <Link
                href="/app/company"
                className="flex items-center justify-between rounded-lg border-2 border-zinc-200 bg-white px-5 py-4 transition hover:border-zinc-950"
              >
                <span className="font-ui text-xs font-bold uppercase tracking-[0.08em] text-zinc-600">
                  ◉ {t('companyProfile')}
                </span>
                <span className="text-lg text-zinc-400">→</span>
              </Link>
            </div>
            <TalentPool user={user} myJobs={myJobs} />

            <h3 className="mt-8 font-alt text-sm font-medium text-zinc-950">{t('myJobs')}</h3>
            {myJobs.length === 0 ? (
              <div className="mt-3 rounded-lg border border-zinc-200 bg-white p-5 text-sm text-zinc-400">
                {t('noJobs')}
              </div>
            ) : (
              <div className="mt-3 divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white">
                {myJobs.map((j) => (
                  <div key={j.id} className="flex items-center justify-between px-5 py-4">
                    <div>
                      <p className="text-sm font-medium text-zinc-900">{j.get('title')}</p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {j.get('location') || '—'} · {j.get('status')}
                      </p>
                    </div>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-600">
                      {j.get('applicationCount') || 0} {t('applicants')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Tabs — Job search / Saved / Applied / Interview prep */}
            <div className="flex items-center gap-7 overflow-x-auto border-b border-zinc-200">
              {(
                [
                  ['search', t('tabSearch')],
                  ['saved', `${t('tabSaved')} (${savedJobs.length})`],
                  ['applied', `${t('tabApplied')} (${applications.length})`],
                  ['talent', t('tabTalent')],
                  ['prep', t('tabPrep')],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setSearchTab(key)}
                  className={`relative shrink-0 pb-2.5 text-sm font-medium transition ${
                    searchTab === key ? 'text-zinc-950' : 'text-zinc-400 hover:text-zinc-700'
                  }`}
                >
                  {label}
                  {key === 'prep' && (
                    <span className="ml-1.5 rounded-full bg-[#ffd900] px-1.5 py-0.5 text-[9px] font-bold uppercase text-zinc-950">
                      {t('newBadge')}
                    </span>
                  )}
                  {searchTab === key && (
                    <span className="absolute inset-x-0 -bottom-px h-[2.5px] bg-zinc-950" />
                  )}
                </button>
              ))}
            </div>

            {searchTab === 'search' && (
              <>
                {/* Suggestions band — latest jobs matched to your CV */}
                <div className="mt-5 rounded-lg bg-zinc-200/60 p-4">
                  <div className="flex items-center justify-between px-1 pb-3">
                    <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-700">
                      <span className="flex h-5 w-5 items-center justify-center rounded bg-zinc-950 text-[10px] text-[#ffd900]">»</span>
                      {t('matchBand')}
                    </p>
                    <span className="text-[11px] text-zinc-400">{t('matchBandSub')}</span>
                  </div>
                  {cvMatches.length === 0 ? (
                    <p className="rounded-lg bg-white px-5 py-4 text-sm text-zinc-400 shadow-[0_1px_3px_rgba(0,0,0,0.12)]">
                      {t('matchEmpty')}
                    </p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      {cvMatches.map(({j, score}) => (
                        <button
                          key={j.id}
                          type="button"
                          onClick={() => setSelectedId(j.id ?? null)}
                          className="group flex flex-col gap-2.5 rounded-lg bg-white p-4 text-start shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_18px_-6px_rgba(0,0,0,0.22)]"
                        >
                          <div className="flex items-center gap-2.5">
                            <CompanyLogo name={j.get('company')?.get?.('name') as string | undefined} />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-zinc-950 group-hover:underline">{j.get('title')}</p>
                              <p className="truncate text-[11px] text-zinc-500">
                                {[j.get('company')?.get?.('name'), j.get('location')].filter(Boolean).join(' · ')}
                              </p>
                            </div>
                          </div>
                          <div className="mt-auto flex items-center justify-between">
                            <span className="rounded-full bg-[#ffd900]/35 px-2 py-0.5 text-[10px] font-bold text-zinc-800">
                              {t('matchPct', {n: Math.min(99, 40 + score * 8)})}
                            </span>
                            <span className="text-[11px] text-zinc-400">{daysAgo(j.createdAt)}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Info callout — soft brand-tinted box */}
                <div className="mt-4 flex gap-3 rounded-lg border border-[#ffd900] bg-[#ffd900]/10 px-5 py-4">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="mt-0.5 shrink-0 text-zinc-700" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4M12 8h.01" />
                  </svg>
                  <div className="text-[13px] leading-6 text-zinc-700">
                    <p className="font-bold text-zinc-950">{t('infoTitle')}</p>
                    <ul className="mt-1 list-disc space-y-0.5 ps-5">
                      <li>{t('infoB1')}</li>
                      <li>{t('infoB2')}</li>
                    </ul>
                    <Link href="/app/ats-check" className="mt-1 inline-block font-semibold text-zinc-950 underline decoration-[#ffd900] decoration-2 underline-offset-2 hover:decoration-zinc-950">
                      {t('infoLink')}
                    </Link>
                  </div>
                </div>

                {/* Search card — what + where + Search */}
                <div className="mt-5 flex flex-col gap-2.5 rounded-lg border border-zinc-200 bg-white p-3 sm:flex-row sm:items-center">
                  <label className="flex flex-1 items-center gap-2.5 rounded-lg border-2 border-zinc-900/85 px-3.5 py-2.5 transition focus-within:border-zinc-950 focus-within:ring-4 focus-within:ring-[#ffd900]/40">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2" strokeLinecap="round">
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>
                    <input
                      value={what}
                      onChange={(e) => setWhat(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && setSearched(true)}
                      placeholder={t('whatPh')}
                      className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
                    />
                  </label>
                  <label className="flex flex-1 items-center gap-2.5 rounded-lg border-2 border-zinc-900/85 px-3.5 py-2.5 transition focus-within:border-zinc-950 focus-within:ring-4 focus-within:ring-[#ffd900]/40">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <input
                      value={where}
                      onChange={(e) => setWhere(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && setSearched(true)}
                      placeholder={t('wherePh')}
                      className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
                    />
                  </label>
                  <button
                    onClick={() => setSearched(true)}
                    className="rounded-full bg-zinc-950 px-7 py-2.5 text-sm font-semibold text-[#ffd900] transition hover:bg-zinc-800"
                  >
                    {t('searchBtn')}
                  </button>
                </div>

                {/* Filter selects */}
                <div className="mt-3.5 flex gap-3">
                  <select
                    value={distance}
                    onChange={(e) => setDistance(e.target.value as 'any' | '25')}
                    className="rounded-lg border-2 border-zinc-900/85 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 outline-none transition focus:border-zinc-950 focus:ring-4 focus:ring-[#ffd900]/40"
                  >
                    <option value="25">{t('miles25')}</option>
                    <option value="any">{t('anyDistance')}</option>
                  </select>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value as 'any' | 'day' | 'week')}
                    className="rounded-lg border-2 border-zinc-900/85 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 outline-none transition focus:border-zinc-950 focus:ring-4 focus:ring-[#ffd900]/40"
                  >
                    <option value="any">{t('anyTime')}</option>
                    <option value="day">{t('pastDay')}</option>
                    <option value="week">{t('pastWeek')}</option>
                  </select>
                </div>

                {/* Results count + sort */}
                <div className="mt-5 flex items-center gap-3">
                  <span className="text-sm text-zinc-500">{t('resultsN', {n: sortedJobs.length})}</span>
                  <span className="ml-auto text-sm text-zinc-500">
                    {t('sortBy')}{' '}
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as 'relevance' | 'newest')}
                      className="rounded-lg border-2 border-zinc-900/85 bg-white px-2.5 py-1.5 text-sm font-medium text-zinc-800 outline-none transition focus:border-zinc-950 focus:ring-4 focus:ring-[#ffd900]/40"
                    >
                      <option value="relevance">{t('sortRelevance')}</option>
                      <option value="newest">{t('sortNewest')}</option>
                    </select>
                  </span>
                </div>

                {/* LinkedIn-style 3-column: profile rail · job list · detail */}
                <div className="mt-3 grid items-start gap-4 lg:grid-cols-[230px_360px_1fr]">
                  {/* Left rail — My items */}
                  <aside className="space-y-4 lg:sticky lg:top-4">
                    {/* My items */}
                    <div className="rounded-lg border border-zinc-200 bg-white">
                      <p className="border-b border-zinc-100 px-4 py-2.5 text-xs font-semibold text-zinc-900">{t('myItems')}</p>
                      <nav className="p-1.5">
                        {[
                          {label: t('myCvs'), href: '/app', icon: 'M6 2h9l5 5v15H6zM14 2v6h6'},
                          {label: t('coverLetter'), href: '/app/cover-letter', icon: 'M4 5h16v14H4zM4 7l8 6 8-6'},
                          {label: t('atsCheck'), href: '/app/ats-check', icon: 'M12 2 3 6v6c0 5 4 9 9 10 5-1 9-5 9-10V6l-9-4Zm-2 14-4-4 1.4-1.4L10 13.2l6.6-6.6L18 8l-8 8Z'},
                          {label: t('templatesLink'), href: '/templates', icon: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'},
                        ].map((item) => (
                          <Link
                            key={item.href + item.label}
                            href={item.href}
                            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={item.icon} />
                            </svg>
                            {item.label}
                          </Link>
                        ))}
                      </nav>
                    </div>
                  </aside>

                  <div className="space-y-2.5">
                    {searched && sortedJobs.length === 0 && jobs.length > 0 && (
                      <div className="rounded-lg border border-zinc-200 bg-white p-4">
                        <p className="text-sm font-semibold text-zinc-900">{t('noExactTitle')}</p>
                        <p className="mt-1.5 text-[13px] leading-5 text-zinc-500">{t('noExactSub')}</p>
                        <button className="mt-1.5 text-[13px] font-medium text-zinc-950 underline">
                          {t('tipsLink')}
                        </button>
                      </div>
                    )}
                    {sortedJobs.length === 0 ? (
                      <div className="rounded-lg border border-zinc-200 bg-white p-5 text-sm text-zinc-400">
                        {t('emptySearch')}
                      </div>
                    ) : (
                      sortedJobs.map((j) => (
                        <button
                          key={j.id}
                          onClick={() => setSelectedId(j.id!)}
                          className={`block w-full rounded-lg border bg-white p-4 text-left transition ${
                            selected?.id === j.id
                              ? 'border-zinc-950 ring-1 ring-[#ffd900]'
                              : 'border-zinc-200 hover:border-zinc-300'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <CompanyLogo name={j.get('company')?.get?.('name') as string | undefined} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-zinc-950">{j.get('title')}</p>
                              <p className="mt-0.5 truncate text-[13px] text-zinc-500">
                                {j.get('company')?.get?.('name') || ''}
                              </p>
                              <p className="mt-0.5 truncate text-[13px] text-zinc-400">
                                {j.get('location') || '—'}
                                {j.get('remote') ? ` · ${t('remoteLbl')}` : ''}
                              </p>
                              <div className="mt-1.5 flex items-center gap-2">
                                {j.get('featured') && (
                                  <span className="text-[10px] font-bold uppercase tracking-wide text-zinc-400">
                                    {t('promoted')}
                                  </span>
                                )}
                                <span className="text-[11px] text-zinc-400">{daysAgo(j.createdAt)}</span>
                              </div>
                            </div>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0">
                              <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                            </svg>
                          </div>
                        </button>
                      ))
                    )}
                  </div>

                  {/* Detail pane */}
                  <div className="rounded-lg border border-zinc-200 bg-white p-6 lg:sticky lg:top-4">
                    {selected ? (
                      <>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <CompanyLogo name={selected.get('company')?.get?.('name') as string | undefined} size="lg" />
                            <div>
                              <h2 className="font-alt text-xl font-medium tracking-tight text-zinc-950">
                                {selected.get('title')}
                              </h2>
                              {(selected.get('salaryMin') || selected.get('salaryMax')) && (
                                <p className="mt-0.5 text-[13px] font-semibold text-zinc-950">
                                  {selected.get('salaryMin') ? `${selected.get('salaryCurrency') ?? 'USD'} ${Number(selected.get('salaryMin')).toLocaleString()}` : ''}
                                  {selected.get('salaryMin') && selected.get('salaryMax') ? ' – ' : ''}
                                  {selected.get('salaryMax') ? `${selected.get('salaryCurrency') ?? 'USD'} ${Number(selected.get('salaryMax')).toLocaleString()}` : ''}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2.5 text-zinc-400">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                            </svg>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                              <circle cx="12" cy="5" r="1.6" />
                              <circle cx="12" cy="12" r="1.6" />
                              <circle cx="12" cy="19" r="1.6" />
                            </svg>
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-zinc-500">
                          <span className="flex items-center gap-1.5">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#18181b" strokeWidth="2" strokeLinecap="round">
                              <rect x="3" y="4" width="18" height="18" rx="2" />
                              <path d="M16 2v4M8 2v4M3 10h18" />
                            </svg>
                            {daysAgo(selected.createdAt)}
                          </span>
                          {selected.get('company')?.get?.('name') && (
                            <span className="flex items-center gap-1.5">
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="2" y="7" width="20" height="14" rx="2" />
                                <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                              </svg>
                              {selected.get('company').get('name')}
                            </span>
                          )}
                          <span className="flex items-center gap-1.5">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                            {selected.get('location') || '—'}
                          </span>
                        </div>
                        <button
                          onClick={() => openApply(selected)}
                          disabled={applying || applications.some((a) => a.get('job')?.id === selected.id)}
                          className="mt-4 flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-[#ffd900] transition hover:bg-zinc-800 disabled:opacity-50"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M7 17 17 7M8 7h9v9" />
                          </svg>
                          {applications.some((a) => a.get('job')?.id === selected.id)
                            ? t('appliedAlready')
                            : applying
                              ? '…'
                              : t('applyNow')}
                        </button>
                        {selected.get('description') && (
                          <p className="mt-5 text-sm leading-6 text-zinc-600">
                            {String(selected.get('description')).slice(0, 600)}
                          </p>
                        )}

                        {/* AI Insights accordion */}
                        <div className="mt-5 rounded-lg border border-zinc-200">
                          <button
                            onClick={() => setInsightsOpen((o) => !o)}
                            className="flex w-full items-center justify-between px-4 py-3"
                          >
                            <span className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="#eab308" aria-hidden="true">
                                <path d="M12 3l1.7 4.8 4.8 1.7-4.8 1.7L12 16l-1.7-4.8-4.8-1.7 4.8-1.7L12 3zM19 15l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9L19 15z" />
                              </svg>
                              {t('aiInsights')}
                            </span>
                            <svg
                              width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
                              className={`transition ${insightsOpen ? 'rotate-180' : ''}`}
                            >
                              <path d="m6 9 6 6 6-6" />
                            </svg>
                          </button>
                          {insightsOpen && (
                            <div className="border-t border-zinc-100 px-4 py-3.5">
                              <p className="text-sm font-semibold text-zinc-900">{t('topMatchWhy')}</p>
                              <p className="mt-1.5 text-[13px] leading-5 text-zinc-500">{t('topMatchBody')}</p>
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <p className="text-sm text-zinc-400">{t('emptySearch')}</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {searchTab === 'saved' && (
              <div className="mt-5 divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white">
                {savedJobs.length === 0 ? (
                  <p className="p-5 text-sm text-zinc-400">{t('noSaved')}</p>
                ) : (
                  savedJobs.map((s) => (
                    <div key={s.id} className="flex items-center justify-between px-5 py-4">
                      <p className="text-sm font-medium text-zinc-900">{s.get('job')?.get?.('title') || '—'}</p>
                      <span className="text-xs text-zinc-400">{s.get('job')?.get?.('location') || ''}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {searchTab === 'applied' && (
              <div className="mt-5 divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white">
                {applications.length === 0 ? (
                  <p className="p-5 text-sm text-zinc-400">{t('noApps')}</p>
                ) : (
                  applications.map((a) => (
                    <div key={a.id} className="flex items-center justify-between px-5 py-4">
                      <p className="text-sm font-medium text-zinc-900">{a.get('job')?.get?.('title') || '—'}</p>
                      <span className="rounded-full bg-[#ffd900]/30 px-2.5 py-1 text-[11px] font-medium text-zinc-950">
                        {a.get('stage') || a.get('status') || 'new'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {searchTab === 'talent' && user && (
              <TalentTab user={user} cvs={cvs.map((c) => ({id: c.id, title: c.title}))} />
            )}

            {searchTab === 'prep' && (
              <div className="mx-auto mt-10 max-w-3xl text-center">
                <h2 className="font-alt text-2xl font-medium tracking-tight text-zinc-950 sm:text-3xl">
                  {t('prepTitle')}
                </h2>
                <p className="mt-2 text-sm text-zinc-500">{t('prepSub')}</p>
                <div className="mt-8 grid gap-3 text-start sm:grid-cols-2">
                  {([1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const).map((n) => (
                    <button
                      key={n}
                      className="flex items-center justify-between gap-3 rounded-full border border-zinc-300 bg-white px-5 py-3 text-sm font-medium text-zinc-800 transition hover:border-zinc-950"
                    >
                      {t(`prepQ${n}`)}
                      <svg
                        width="20" height="20" viewBox="0 0 24 24" fill="#e4e4e7" aria-hidden="true" className="shrink-0"
                      >
                        <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.2 14.2-4-4 1.4-1.4 2.6 2.6 5.6-5.6 1.4 1.4-7 7Z" />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
      )}

      {/* App footer — compact black band */}
      <footer className="mt-auto bg-zinc-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 py-9">
          <Wordmark dark size="text-[1.15rem]" />
          <nav className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            {([
              {label: tf('templates'), href: '/app/cv/new'},
              {label: tf('jobs'), href: '/app'},
              {label: tf('pricing'), href: '/pricing'},
              {label: tf('dashboard'), href: '/app'},
              {label: tp('profileTitle'), href: '/app/profile'},
              {label: tf('contactUs'), href: 'mailto:hello@risette.app'},
            ] as const).map((link, i) => (
              <span key={link.href + link.label} className="flex items-center gap-3">
                {i > 0 && <span className="h-3 w-px bg-white/20" aria-hidden="true" />}
                <a
                  href={link.href}
                  className="font-ui text-[11px] font-semibold uppercase tracking-[0.1em] text-white/70 transition-colors hover:text-[#ffd900]"
                >
                  {link.label}
                </a>
              </span>
            ))}
          </nav>
          <div className="flex items-center gap-3.5">
            {[
              {
                label: 'Facebook',
                icon: <path d="M13.5 21v-7h2.4l.6-3h-3V9.1c0-.9.3-1.5 1.6-1.5H16V5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9V11H7v3h3v7h3.5Z" fill="currentColor" stroke="none" />,
              },
              {
                label: 'LinkedIn',
                icon: <path d="M7 8.5H4.5V19H7V8.5Zm.3-3.7a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM13 19v-5.3c0-.3 0-.6.1-.8.2-.6.7-1.2 1.5-1.2 1 0 1.4.8 1.4 2V19h2.5v-5.7c0-2.3-1.2-3.4-2.9-3.4-1.3 0-1.9.7-2.2 1.3V8.5h-2.9c0 .7 0 10.5 0 10.5H13Z" fill="currentColor" stroke="none" />,
              },
              {
                label: 'X',
                icon: <path d="M18.9 2H22l-6.8 7.8L23.3 22h-6.3l-4.9-6.4L6.5 22H3.4l7.3-8.3L1 2h6.4l4.4 5.9L18.9 2Zm-1.1 18h1.7L7.6 3.8H5.7L17.8 20Z" fill="currentColor" stroke="none" />,
              },
            ].map((s) => (
              <a
                key={s.label}
                href="#"
                aria-label={s.label}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white/70 transition hover:border-[#ffd900] hover:text-[#ffd900]"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  {s.icon}
                </svg>
              </a>
            ))}
          </div>
          <div className="flex max-w-lg flex-col items-center gap-1.5 text-center">
            <span className="text-[11px] font-medium text-zinc-500">
              © {nowTs ? new Date(nowTs).getFullYear() : '…'} Risette Ltd. {tf('rights')}
            </span>
            <span className="text-[10px] leading-relaxed text-zinc-600">{tf('legalEntity')}</span>
            <span className="text-[10px] leading-relaxed text-zinc-600">{tf('trademark')}</span>
          </div>
        </div>
      </footer>

      {/* Apply dialog — choose a saved CV or upload a file */}
      {applyFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            aria-hidden="true"
            onClick={() => !applying && setApplyFor(null)}
            className="absolute inset-0 cursor-default bg-zinc-950/60 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-md rounded-lg border-2 border-zinc-900/85 bg-white p-6 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.5)]">
            <h3 className="text-lg font-semibold tracking-tight text-zinc-950">{t('applyTitle')}</h3>
            <p className="mt-1 text-xs leading-5 text-zinc-500">
              {applyFor.get('title')} · {applyFor.get('company')?.get?.('name')}
            </p>
            <p className="mt-2 text-[13px] leading-5 text-zinc-500">{t('applySub')}</p>

            <p className="mt-4 font-ui text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-500">{t('chooseCv')}</p>
            <div className="mt-2 max-h-44 space-y-1.5 overflow-y-auto">
              {cvs.length === 0 && (
                <p className="rounded-lg border border-dashed border-zinc-300 px-3 py-2.5 text-xs text-zinc-400">{t('emptyCvsHint')}</p>
              )}
              {cvs.map((cv) => (
                <button
                  key={cv.id}
                  onClick={() => { setApplyCvId(cv.id!); setCvFileUrl(''); setCvFileName(''); }}
                  className={`flex w-full items-center gap-2.5 rounded-lg border-2 px-3 py-2.5 text-left transition ${
                    applyCvId === cv.id ? 'border-zinc-950 bg-[#ffd900]/30' : 'border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${applyCvId === cv.id ? 'border-zinc-950 bg-zinc-950' : 'border-zinc-300'}`}>
                    {applyCvId === cv.id && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-zinc-800">{cv.title}</span>
                    {cv.updatedAt && (
                      <span className="block text-[11px] text-zinc-400">
                        {cv.updatedAt.toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}
                      </span>
                    )}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-3">
              <span className="h-px flex-1 bg-zinc-200" />
              <span className="text-[11px] font-medium text-zinc-400">{t('orUpload')}</span>
              <span className="h-px flex-1 bg-zinc-200" />
            </div>
            <label className={`mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-3 text-sm transition ${
              cvFileName ? 'border-zinc-950 bg-[#ffd900]/30 text-zinc-950' : 'border-zinc-300 text-zinc-500 hover:border-zinc-950 hover:text-zinc-950'
            }`}>
              {uploadingCv ? (
                <Spinner className="h-4 w-4" />
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 16V4m0 0 4 4m-4-4-4 4M4 20h16" />
                </svg>
              )}
              <span className="truncate font-medium">
                {uploadingCv ? t('uploadingCv') : cvFileName ? `${t('cvAttached')}: ${cvFileName}` : t('uploadCv')}
              </span>
              <input
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f && f.size <= 10 * 1024 * 1024) void uploadCvFile(f);
                  e.target.value = '';
                }}
              />
            </label>
            <p className="mt-1.5 text-center text-[11px] text-zinc-400">{t('uploadHint')}</p>

            {/* Optional cover letter */}
            <label className="mt-4 block">
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-500">{t('attachCl')}</span>
              <select
                value={applyClId}
                onChange={(e) => setApplyClId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border-2 border-zinc-900/85 bg-white px-3 py-2 text-sm font-medium text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-4 focus:ring-[#ffd900]/40"
              >
                <option value="">{t('noCl')}</option>
                {cls.map((c) => (
                  <option key={c.id} value={c.id}>{c.get('title') || '—'}</option>
                ))}
              </select>
            </label>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setApplyFor(null)}
                disabled={applying}
                className="rounded-full border-2 border-zinc-200 px-5 py-2 text-sm font-semibold text-zinc-600 transition hover:border-zinc-400 disabled:opacity-50"
              >
                {t('cancelApply')}
              </button>
              <button
                onClick={confirmApply}
                disabled={applying || (!applyCvId && !cvFileUrl && cvs.length > 0)}
                className="rounded-full bg-zinc-950 px-6 py-2 text-sm font-semibold text-[#ffd900] transition hover:bg-zinc-800 disabled:opacity-50"
              >
                {applying ? '…' : t('confirmApply')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
