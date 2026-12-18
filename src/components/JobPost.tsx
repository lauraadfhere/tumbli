'use client';

import {use, useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import Parse, {initParse} from '@/lib/parse';
import Spinner from './Spinner';
import {CompanyLogo} from './Dashboard';

function age(date: Date | undefined, t: (k: string, v?: Record<string, number>) => string) {
  if (!date) return '';
  const d = Math.floor((Date.now() - date.getTime()) / 86400000);
  return d <= 0 ? t('today') : t('daysAgo', {n: d});
}

export default function JobPost({params}: {params: Promise<{jobId: string}>}) {
  const {jobId} = use(params);
  const t = useTranslations('JobPost');
  const [job, setJob] = useState<Parse.Object | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [user, setUser] = useState<Parse.User | null>(null);
  const [applicants, setApplicants] = useState<Parse.Object[]>([]);
  const [comments, setComments] = useState<Parse.Object[]>([]);
  const [comment, setComment] = useState('');
  const [posting, setPosting] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    initParse();
    const u = Parse.User.current();
    new Parse.Query('Job')
      .include('company')
      .get(jobId)
      .then(async (j) => {
        setJob(j);
        setUser(u ?? null);
        j.increment('viewCount');
        j.save().catch(() => {});
        // Comments are public-read
        new Parse.Query('JobComment')
          .equalTo('job', j)
          .descending('createdAt')
          .limit(100)
          .find()
          .then(setComments)
          .catch(() => {});
        if (!u) return;
        // Applicants — ACL limits this to the job owner (and own application)
        const apps = await new Parse.Query('Application')
          .equalTo('job', j)
          .include('candidate')
          .include('cv')
          .descending('createdAt')
          .limit(200)
          .find()
          .catch(() => []);
        setApplicants(apps);
        setApplied(apps.some((a) => a.get('candidate')?.id === u.id));
      })
      .catch(() => setNotFound(true));
  }, [jobId]);

  async function postComment(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !job || !comment.trim()) return;
    setPosting(true);
    try {
      const c = new Parse.Object('JobComment');
      c.set('job', job);
      c.set('author', user);
      c.set('authorName', (user.get('fullName') as string) || (user.get('username') as string) || t('aUser'));
      c.set('body', comment.trim());
      const acl = new Parse.ACL();
      acl.setPublicReadAccess(true);
      acl.setWriteAccess(user, true);
      c.setACL(acl);
      await c.save();
      setComments((prev) => [c, ...prev]);
      setComment('');
    } finally {
      setPosting(false);
    }
  }

  if (notFound) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 pt-16 text-sm text-zinc-400">
        <p>{t('notFound')}</p>
        <Link href="/jobs" className="font-semibold text-zinc-950 underline underline-offset-2">← {t('backToJobs')}</Link>
      </div>
    );
  }
  if (!job) {
    return (
      <div className="flex min-h-screen items-center justify-center pt-16">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  const company = job.get('company') as Parse.Object | undefined;
  const isOwner = user?.id === (job.get('postedBy') as Parse.User | undefined)?.id;
  const salary = job.get('salaryMin')
    ? `${job.get('salaryCurrency') ?? ''}${(job.get('salaryMin') as number).toLocaleString()} – ${(job.get('salaryMax') as number)?.toLocaleString() ?? ''}`
    : '';

  return (
    <div className="min-h-screen bg-zinc-50 pt-16 [font-family:Arial,Helvetica,sans-serif]">
      <div className="mx-auto max-w-4xl px-6 py-10">
        <Link href="/jobs" className="text-xs font-semibold text-zinc-500 hover:text-zinc-950">← {t('backToJobs')}</Link>

        {/* Post header card */}
        <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-start gap-4">
            <CompanyLogo name={company?.get?.('name') as string | undefined} size="lg" />
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">{job.get('title')}</h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-zinc-600">
                {company?.get?.('name') && (
                  <span className="flex items-center gap-1 font-semibold text-zinc-950">
                    {company.get('name')}
                    {company.get('verified') && (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="#0d9488" aria-hidden="true">
                        <path d="M12 1 3 5v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V5l-9-4Zm-2 15-4-4 1.4-1.4L10 13.2l6.6-6.6L18 8l-8 8Z" />
                      </svg>
                    )}
                  </span>
                )}
                {[job.get('location'), job.get('remote') ? t('remote') : null].filter(Boolean).join(' · ')}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                {job.get('type') && <span className="rounded-full bg-[#ffd900]/40 px-2.5 py-1 font-semibold text-zinc-900">{job.get('type')}</span>}
                {salary && <span className="font-bold text-zinc-950">{salary}</span>}
                <span className="text-zinc-400">{age(job.createdAt, t)}</span>
                {(job.get('viewCount') ?? 0) > 0 && (
                  <span className="text-zinc-400">· {t('views', {n: job.get('viewCount') ?? 0})}</span>
                )}
              </div>
            </div>
            {!isOwner && (
              <Link
                href={user ? '/app' : '/signup'}
                className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-bold text-[#ffd900] transition hover:bg-zinc-800"
              >
                {applied ? t('applied') : t('apply')}
              </Link>
            )}
          </div>
        </div>

        {/* Full description */}
        <div className="mt-5 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
          <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-zinc-500">{t('about')}</h2>
          <p className="mt-3 whitespace-pre-wrap text-[15px] leading-7 text-zinc-800">{job.get('description')}</p>
          {(job.get('tags') as string[] | undefined)?.length ? (
            <div className="mt-5 flex flex-wrap gap-2">
              {(job.get('tags') as string[]).map((tag) => (
                <span key={tag} className="rounded-full border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600">{tag}</span>
              ))}
            </div>
          ) : null}
        </div>

        {/* Applicants — visible to the job owner (ACL-enforced) */}
        {user && applicants.length > 0 && (
          <div className="mt-5 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
            <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-zinc-500">
              {t('applicants')} <span className="ms-1 rounded-full bg-[#ffd900] px-2 py-0.5 text-[11px] text-zinc-950">{applicants.length}</span>
            </h2>
            <ul className="mt-4 divide-y divide-zinc-100">
              {applicants.map((a) => {
                const cand = a.get('candidate') as Parse.User | undefined;
                const cv = a.get('cv') as Parse.Object | undefined;
                const cvData = cv?.get('data') as {basics?: {name?: string; headline?: string}} | undefined;
                const name = (cand?.get('fullName') as string) || cvData?.basics?.name || t('aCandidate');
                const headline = cvData?.basics?.headline || cv?.get('title') || '';
                return (
                  <li key={a.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-sm font-bold text-[#ffd900]">
                      {name.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-zinc-950">{name}</p>
                      {headline && <p className="truncate text-xs text-zinc-500">{headline}</p>}
                      {cv && (
                        <Link href={`/app/cv/${cv.id}/view`} className="text-xs font-medium text-zinc-500 underline underline-offset-2 hover:text-zinc-950">
                          {t('viewCv')} →
                        </Link>
                      )}
                    </div>
                    <div className="text-end">
                      <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold capitalize text-zinc-700">
                        {a.get('status') ?? 'applied'}
                      </span>
                      <p className="mt-1 text-[10px] text-zinc-400">{age(a.createdAt, t)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Comments */}
        <div className="mt-5 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
          <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-zinc-500">
            {t('comments')} <span className="text-zinc-400">({comments.length})</span>
          </h2>
          {user ? (
            <form onSubmit={postComment} className="mt-4 flex gap-2">
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t('commentPh')}
                className="flex-1 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-[#ffd900]/50"
              />
              <button
                type="submit"
                disabled={posting || !comment.trim()}
                className="rounded-lg bg-zinc-950 px-5 py-2.5 text-sm font-bold text-[#ffd900] transition hover:bg-zinc-800 disabled:opacity-40"
              >
                {t('post')}
              </button>
            </form>
          ) : (
            <p className="mt-4 text-sm text-zinc-500">
              <Link href="/login" className="font-semibold text-zinc-950 underline underline-offset-2">{t('signIn')}</Link>{' '}
              {t('toComment')}
            </p>
          )}
          <ul className="mt-5 space-y-4">
            {comments.map((c) => (
              <li key={c.id} className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ffd900] text-xs font-bold text-zinc-950">
                  {(c.get('authorName') as string)?.slice(0, 1).toUpperCase() ?? '?'}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-zinc-950">
                    {c.get('authorName')}
                    <span className="ms-2 font-normal text-zinc-400">{age(c.createdAt, t)}</span>
                  </p>
                  <p className="mt-0.5 text-sm leading-6 text-zinc-700">{c.get('body')}</p>
                </div>
              </li>
            ))}
            {comments.length === 0 && <li className="text-sm text-zinc-400">{t('noComments')}</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
