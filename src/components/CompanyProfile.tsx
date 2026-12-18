'use client';

import {useEffect, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {useRouter, Link} from '@/i18n/navigation';
import Parse, {initParse} from '@/lib/parse';
import {getPoints, POST_JOB_COST} from '@/lib/points';
import Spinner from './Spinner';

const SIZES = ['1-10', '11-50', '51-200', '201-500', '500+'];

export default function CompanyProfile() {
  const t = useTranslations('Company');
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [user, setUser] = useState<Parse.User | null>(null);
  const [checking, setChecking] = useState(true);
  const [company, setCompany] = useState<Parse.Object | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [stats, setStats] = useState({jobs: 0, views: 0, apps: 0});

  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [size, setSize] = useState('1-10');
  const [desc, setDesc] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [vStatus, setVStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    initParse();
    const u = Parse.User.current();
    if (!u) {
      router.replace('/login');
      return;
    }
    const timer = setTimeout(async () => {
      setUser(u);
      setChecking(false);
      const {balance: b} = await getPoints(u);
      setBalance(b);
      const c = await new Parse.Query('Company').equalTo('owner', u).first().catch(() => undefined);
      if (c) {
        setCompany(c);
        setName(c.get('name') ?? '');
        setWebsite(c.get('website') ?? '');
        setSize(c.get('size') ?? '1-10');
        setDesc(c.get('description') ?? '');
        setLogoUrl(c.get('logoUrl') ?? '');
        setVStatus(c.get('verifyStatus') ?? '');
        const jobs = await new Parse.Query('Job').equalTo('company', c).limit(500).find().catch(() => []);
        const views = (jobs as Parse.Object[]).reduce((n, j) => n + ((j.get('viewCount') as number) ?? 0), 0);
        setStats({jobs: jobs.length, views, apps: 0});
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [router]);

  async function uploadLogo(file: File) {
    if (!user) return;
    setUploading(true);
    try {
      const res = await fetch('/api/storage/upload-avatar', {
        method: 'POST',
        headers: {
          'x-session-token': user.getSessionToken() ?? '',
          'x-file-name': file.name,
          'content-type': file.type || 'application/octet-stream',
        },
        body: file,
      });
      if (res.ok) {
        const {url} = await res.json();
        if (url) setLogoUrl(url);
      }
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    if (!user || !name.trim()) return;
    setSaving(true);
    setError('');
    try {
      let c = company;
      if (!c) {
        c = new Parse.Object('Company');
        c.set('owner', user);
        const acl = new Parse.ACL(user);
        acl.setPublicReadAccess(true);
        c.setACL(acl);
      }
      c.set('name', name.trim());
      c.set('website', website.trim());
      c.set('size', size);
      c.set('description', desc.trim());
      c.set('logoUrl', logoUrl);
      await c.save();
      setCompany(c);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError((err as {message?: string}).message ?? t('saveErr'));
    } finally {
      setSaving(false);
    }
  }

  async function requestVerify() {
    if (!company) return;
    setVerifyBusy(true);
    try {
      company.set('verifyStatus', 'pending');
      company.set('verifyNote', '');
      await company.save();
      setVStatus('pending');
    } catch {
      setError(t('verifyErr'));
    } finally {
      setVerifyBusy(false);
    }
  }

  if (checking) {
    return <div className="flex h-72 items-center justify-center"><Spinner className="h-10 w-10" /></div>;
  }

  const input =
    'mt-1.5 w-full rounded-xl border-2 border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 placeholder-zinc-400 outline-none transition focus:border-[#027564] focus:ring-4 focus:ring-[#027564]/10';
  const label = 'block text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500';

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-10">
      {/* LinkedIn-style profile card */}
      <div className="overflow-hidden rounded-2xl border-2 border-zinc-900/85 bg-white">
        <div className="h-32 bg-gradient-to-r from-zinc-950 via-[#3a2a1c] to-[#027564]" />
        <div className="px-6 pb-6">
          <div className="-mt-12 flex items-end justify-between">
            <button
              onClick={() => fileRef.current?.click()}
              className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-zinc-100 shadow-md transition hover:opacity-90"
              title={t('logoHint')}
            >
              {uploading ? (
                <Spinner className="h-5 w-5 text-zinc-400" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl || '/default-avatar.png'} alt="" className="h-full w-full object-cover" />
              )}
            </button>
            {company?.get('verified') && (
              <span className="mb-1 flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-[#027564]">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1 3 5v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V5l-9-4Zm-2 15-4-4 1.4-1.4L10 13.2l6.6-6.6L18 8l-8 8Z" /></svg>
                {t('verified')}
              </span>
            )}
            {!company?.get('verified') && vStatus === 'pending' && (
              <span className="mb-1 flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-600">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
                {t('verifyPending')}
              </span>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
            onChange={(e) => {const f = e.target.files?.[0]; if (f) uploadLogo(f); e.target.value = '';}} />
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">{name || t('untitled')}</h1>
          {website && <p className="mt-0.5 text-sm font-medium text-[#027564]">{website}</p>}
          <p className="mt-1 text-xs text-zinc-400">{size} · {t('members')}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_260px]">
        {/* Editable profile */}
        <div className="rounded-2xl border-2 border-zinc-900/85 bg-white p-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.15em] text-zinc-950">{t('profileSection')}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={label}>{t('name')} *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className={input} placeholder={t('namePh')} />
            </div>
            <div>
              <label className={label}>{t('website')}</label>
              <input value={website} onChange={(e) => setWebsite(e.target.value)} className={input} placeholder="acme.com" />
            </div>
            <div>
              <label className={label}>{t('size')}</label>
              <select value={size} onChange={(e) => setSize(e.target.value)} className={input}>
                {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={label}>{t('about')}</label>
              <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} className={`${input} resize-y`} placeholder={t('aboutPh')} />
            </div>
          </div>
          {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}
          <div className="mt-5 flex items-center gap-3">
            <button onClick={save} disabled={saving || !name.trim()}
              className="rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-[#ffd900] transition hover:bg-[#027564] hover:text-white disabled:opacity-50">
              {saving ? '…' : saved ? t('saved') : t('save')}
            </button>
          </div>
        </div>

        {/* Budget + stats sidebar */}
        <div className="space-y-5">
          {/* Verification */}
          <div className="rounded-2xl border-2 border-zinc-900/85 bg-white p-5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" className="text-zinc-400" aria-hidden="true"><path d="M12 1 3 5v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V5l-9-4Zm-2 15-4-4 1.4-1.4L10 13.2l6.6-6.6L18 8l-8 8Z" /></svg>
              {t('verification')}
            </p>
            {company?.get('verified') ? (
              <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-[#027564]">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1 3 5v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V5l-9-4Zm-2 15-4-4 1.4-1.4L10 13.2l6.6-6.6L18 8l-8 8Z" /></svg>
                {t('verifyDone')}
              </p>
            ) : vStatus === 'pending' ? (
              <>
                <p className="mt-2 text-sm font-semibold text-amber-600">{t('verifyPendingTitle')}</p>
                <p className="mt-1 text-[11px] leading-4 text-zinc-500">{t('verifyPendingHint')}</p>
              </>
            ) : (
              <>
                <p className="mt-2 text-[11px] leading-4 text-zinc-500">
                  {vStatus === 'rejected' ? t('verifyRejected') : t('verifyHint')}
                </p>
                <button
                  type="button"
                  onClick={requestVerify}
                  disabled={verifyBusy || !company}
                  className="mt-3 w-full rounded-full bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-[#ffd900] transition hover:bg-zinc-800 disabled:opacity-50"
                >
                  {verifyBusy ? '…' : t('verifyRequest')}
                </button>
              </>
            )}
          </div>
          <div className="rounded-2xl border-2 border-zinc-900/85 bg-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500">{t('budget')}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-zinc-950">
              {balance ?? '—'} <span className="text-sm font-medium text-zinc-400">{t('pts')}</span>
            </p>
            <p className="mt-1 text-[11px] leading-4 text-zinc-500">{t('budgetHint', {cost: POST_JOB_COST})}</p>
            <Link href="/app/post-job"
              className="mt-4 block rounded-full bg-zinc-950 px-4 py-2.5 text-center text-sm font-semibold text-[#ffd900] transition hover:bg-[#027564] hover:text-white">
              {t('postJob')}
            </Link>
          </div>
          <div className="rounded-2xl border-2 border-zinc-900/85 bg-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500">{t('stats')}</p>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-zinc-500">{t('jobsPosted')}</dt><dd className="font-bold">{stats.jobs}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">{t('totalViews')}</dt><dd className="font-bold">{stats.views}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
