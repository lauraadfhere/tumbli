'use client';

import {useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link, useRouter} from '@/i18n/navigation';
import Parse, {initParse} from '@/lib/parse';
import Wordmark from './Wordmark';
import Spinner from './Spinner';
import {getPoints, spendPoints, POST_JOB_COST} from '@/lib/points';
import {pushNotification} from '@/lib/notify';

const inputClass =
  'w-full rounded-none border-2 border-zinc-900/85 bg-white px-3 py-2 text-sm font-medium text-zinc-900 placeholder:font-normal placeholder:text-zinc-400 outline-none transition focus:border-[#027564] focus:ring-4 focus:ring-[#027564]/15';
const labelClass = 'mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-900';

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'freelance'] as const;

export default function PostJob() {
  const t = useTranslations('PostJob');
  const router = useRouter();
  const [user, setUser] = useState<Parse.User | null>(null);
  const [checking, setChecking] = useState(true);
  const [company, setCompany] = useState<Parse.Object | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [wallet, setWallet] = useState<Parse.Object | null>(null);

  // company profile fields
  const [cName, setCName] = useState('');
  const [cWebsite, setCWebsite] = useState('');
  const [cSize, setCSize] = useState('1-10');
  const [cDesc, setCDesc] = useState('');
  const [savingCompany, setSavingCompany] = useState(false);

  // job fields
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState<(typeof JOB_TYPES)[number]>('full-time');
  const [remote, setRemote] = useState(false);
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [tags, setTags] = useState('');
  const [description, setDescription] = useState('');
  const [applyMode, setApplyMode] = useState<'internal' | 'external'>('internal');
  const [externalUrl, setExternalUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [posted, setPosted] = useState(false);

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
      const {wallet: w, balance: b} = await getPoints(u);
      setWallet(w);
      setBalance(b);
      const cq = new Parse.Query('Company');
      cq.equalTo('owner', u);
      const c = await cq.first().catch(() => undefined);
      if (c) {
        setCompany(c);
        setCName(c.get('name') ?? '');
        setCWebsite(c.get('website') ?? '');
        setCSize(c.get('size') ?? '1-10');
        setCDesc(c.get('description') ?? '');
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [router]);

  async function saveCompany(): Promise<Parse.Object | null> {
    if (!user || !cName.trim()) return null;
    setSavingCompany(true);
    try {
      let c = company;
      if (!c) {
        c = new Parse.Object('Company');
        c.set('owner', user);
        const acl = new Parse.ACL(user);
        acl.setPublicReadAccess(true);
        c.setACL(acl);
      }
      c.set('name', cName.trim());
      c.set('website', cWebsite.trim());
      c.set('size', cSize);
      c.set('description', cDesc.trim());
      await c.save();
      setCompany(c);
      return c;
    } catch {
      setError(t('companyErr'));
      return null;
    } finally {
      setSavingCompany(false);
    }
  }

  async function submit() {
    setError('');
    if (!title.trim() || !description.trim()) {
      setError(t('required'));
      return;
    }
    if (applyMode === 'external' && !/^https?:\/\//i.test(externalUrl)) {
      setError(t('urlErr'));
      return;
    }
    if (!wallet || balance === null || balance < POST_JOB_COST) {
      setError(t('noPoints'));
      return;
    }
    setBusy(true);
    try {
      const c = await saveCompany();
      if (!cName.trim() && !c) {
        setError(t('needCompany'));
        setBusy(false);
        return;
      }

      const job = new Parse.Object('Job');
      job.set('postedBy', user);
      if (c) job.set('company', c);
      job.set('title', title.trim());
      job.set('location', location.trim());
      job.set('type', type);
      job.set('remote', remote);
      if (salaryMin) job.set('salaryMin', Number(salaryMin));
      if (salaryMax) job.set('salaryMax', Number(salaryMax));
      job.set('salaryCurrency', currency);
      job.set('tags', tags.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 8));
      job.set('description', description.trim());
      job.set('applyMode', applyMode);
      if (applyMode === 'external') job.set('externalUrl', externalUrl.trim());
      job.set('status', 'open');
      job.set('moderationStatus', 'approved');
      job.set('viewCount', 0);
      job.set('applyClicks', 0);
      job.set('applicationCount', 0);
      const acl = new Parse.ACL(user);
      acl.setPublicReadAccess(true);
      job.setACL(acl);
      await job.save();

      const next = await spendPoints(wallet, POST_JOB_COST);
      setBalance(next);

      if (user) {
        await pushNotification(user, 'jobLive', title.trim());
      }
      setPosted(true);
    } catch {
      setError(t('postErr'));
    } finally {
      setBusy(false);
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-100">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (posted) {
    return (
      <div className="flex min-h-screen flex-col bg-zinc-100">
        <header className="flex items-center gap-4 bg-[#3a2a1c] px-4 py-2.5 text-white">
          <Wordmark dark size="text-base" />
        </header>
        <div className="flex flex-1 items-center justify-center px-6">
          <div className="w-full max-w-md rounded-none border-2 border-zinc-950 bg-white p-8 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-none bg-[#027564] text-2xl text-white">✓</span>
            <h1 className="mt-4 font-alt text-2xl font-bold text-zinc-950">{t('liveTitle')}</h1>
            <p className="mt-2 text-sm text-zinc-500">{t('liveBody')}</p>
            <p className="mt-3 text-xs font-semibold text-zinc-700">
              {t('balanceLeft', {n: balance ?? 0})}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/app" className="rounded-none bg-zinc-950 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[#ffd900] hover:bg-zinc-800">
                {t('toDashboard')}
              </Link>
              <button
                onClick={() => { setPosted(false); setTitle(''); setLocation(''); setTags(''); setDescription(''); setExternalUrl(''); }}
                className="rounded-none border-2 border-zinc-950 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-zinc-950 hover:bg-zinc-100"
              >
                {t('postAnother')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const lowPoints = balance !== null && balance < POST_JOB_COST;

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
        <div className="flex-1" />
        <span className={`rounded-none border-2 px-3 py-1 text-xs font-bold ${lowPoints ? 'border-red-400 bg-red-400/10 text-red-300' : 'border-[#ffd900] bg-[#ffd900]/10 text-[#ffd900]'}`}>
          ◈ {balance ?? '…'} {t('pts')}
        </span>
      </header>

      <main className="mx-auto grid w-full max-w-5xl flex-1 gap-6 px-6 py-8 lg:grid-cols-[340px_1fr]">
        {/* Company profile */}
        <div className="rounded-none border-2 border-zinc-950 bg-white p-5">
          <h2 className="border-b-2 border-zinc-950 pb-2 font-alt text-sm font-bold uppercase tracking-[0.1em] text-zinc-950">
            {t('companySection')}
          </h2>
          <p className="mt-2 text-[11px] leading-4 text-zinc-500">{t('companyHint')}</p>
          <div className="mt-4 space-y-3">
            <div>
              <label className={labelClass}>{t('companyName')} *</label>
              <input className={inputClass} value={cName} onChange={(e) => setCName(e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>{t('website')}</label>
              <input className={inputClass} value={cWebsite} placeholder="https://…" onChange={(e) => setCWebsite(e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>{t('size')}</label>
              <select className={inputClass} value={cSize} onChange={(e) => setCSize(e.target.value)}>
                {['1-10', '11-50', '51-200', '201-1000', '1000+'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>{t('about')}</label>
              <textarea className={`${inputClass} min-h-20 resize-y`} value={cDesc} onChange={(e) => setCDesc(e.target.value)} />
            </div>
            <button
              onClick={saveCompany}
              disabled={savingCompany || !cName.trim()}
              className="w-full rounded-none border-2 border-zinc-950 px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] text-zinc-950 transition hover:bg-zinc-950 hover:text-[#ffd900] disabled:opacity-40"
            >
              {savingCompany ? '…' : company ? t('updateCompany') : t('saveCompany')}
            </button>
          </div>
        </div>

        {/* Job form */}
        <div className="rounded-none border-2 border-zinc-950 bg-white p-5">
          <div className="flex items-center justify-between border-b-2 border-zinc-950 pb-2">
            <h2 className="font-alt text-sm font-bold uppercase tracking-[0.1em] text-zinc-950">{t('jobSection')}</h2>
            <span className="text-[11px] font-semibold text-zinc-500">{t('cost', {n: POST_JOB_COST})}</span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className={labelClass}>{t('jobTitle')} *</label>
              <input className={inputClass} value={title} placeholder={t('jobTitlePh')} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>{t('location')}</label>
              <input className={inputClass} value={location} placeholder={t('locationPh')} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>{t('type')}</label>
              <select className={inputClass} value={type} onChange={(e) => setType(e.target.value as typeof type)}>
                {JOB_TYPES.map((jt) => <option key={jt} value={jt}>{t(`type_${jt.replace('-', '')}`)}</option>)}
              </select>
            </div>
            <div className="col-span-2 flex items-center gap-2">
              <input id="remote" type="checkbox" checked={remote} onChange={(e) => setRemote(e.target.checked)} className="h-4 w-4 accent-[#027564]" />
              <label htmlFor="remote" className="text-sm font-medium text-zinc-800">{t('remote')}</label>
            </div>
            <div>
              <label className={labelClass}>{t('salaryMin')}</label>
              <input className={inputClass} type="number" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} />
            </div>
            <div className="grid grid-cols-[1fr_80px] gap-2">
              <div>
                <label className={labelClass}>{t('salaryMax')}</label>
                <input className={inputClass} type="number" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>{t('cur')}</label>
                <select className={inputClass} value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  {['USD', 'EUR', 'GBP', 'AED', 'SAR'].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="col-span-2">
              <label className={labelClass}>{t('tags')}</label>
              <input className={inputClass} value={tags} placeholder={t('tagsPh')} onChange={(e) => setTags(e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className={labelClass}>{t('desc')} *</label>
              <textarea className={`${inputClass} min-h-40 resize-y leading-6`} value={description} placeholder={t('descPh')} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className={labelClass}>{t('applyMode')}</label>
              <div className="flex gap-2">
                {(['internal', 'external'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setApplyMode(m)}
                    className={`flex-1 rounded-none border-2 px-3 py-2 text-xs font-bold uppercase tracking-[0.08em] transition ${
                      applyMode === m ? 'border-zinc-950 bg-zinc-950 text-[#ffd900]' : 'border-zinc-300 text-zinc-600 hover:border-zinc-950'
                    }`}
                  >
                    {t(`apply_${m}`)}
                  </button>
                ))}
              </div>
            </div>
            {applyMode === 'external' && (
              <div className="col-span-2">
                <label className={labelClass}>{t('externalUrl')}</label>
                <input className={inputClass} value={externalUrl} placeholder="https://…" onChange={(e) => setExternalUrl(e.target.value)} />
              </div>
            )}
          </div>

          {error && <p className="mt-3 border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>}
          {lowPoints && (
            <p className="mt-3 border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
              {t('lowPoints', {n: POST_JOB_COST})}
            </p>
          )}

          <button
            onClick={submit}
            disabled={busy || lowPoints}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-none bg-zinc-950 px-4 py-3 text-sm font-bold text-[#ffd900] transition hover:bg-zinc-800 disabled:opacity-40"
          >
            {busy ? '…' : t('publish', {n: POST_JOB_COST})}
          </button>
        </div>
      </main>
    </div>
  );
}
