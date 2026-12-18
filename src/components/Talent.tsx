'use client';

import {useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import SmartTextarea from './SmartTextarea';
import Parse, {initParse} from '@/lib/parse';
import {pushNotification} from '@/lib/notify';
import Spinner from './Spinner';

const FIELD_TAGS = ['Engineering', 'Design', 'Data & AI', 'Product', 'Marketing', 'Sales', 'Finance', 'Healthcare', 'People & Ops', 'Customer Support'];
const FIELD_KEY: Record<string, string> = {
  Engineering: 'fldEng', Design: 'fldDesign', 'Data & AI': 'fldData', Product: 'fldProd',
  Marketing: 'fldMkt', Sales: 'fldSales', Finance: 'fldFin', Healthcare: 'fldHealth',
  'People & Ops': 'fldOps', 'Customer Support': 'fldSup',
};
const fldName = (t: (k: string) => string, tag: string) => t(FIELD_KEY[tag] ?? 'fldEng');
const AVAILABILITY = ['immediately', 'twoWeeks', 'oneMonth', 'negotiable'] as const;

const input =
  'w-full rounded-lg border-2 border-zinc-900/85 bg-white px-3 py-2 text-sm font-medium text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-4 focus:ring-[#ffd900]/40';
const label = 'mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-700';

function pubReadOwnerWrite(owner: Parse.User) {
  const acl = new Parse.ACL();
  acl.setPublicReadAccess(true);
  acl.setPublicWriteAccess(false);
  acl.setWriteAccess(owner, true);
  return acl;
}

/* ------------------------------------------------------------------ */
/*  Seeker side — "Open to offers" listing + received offers           */
/* ------------------------------------------------------------------ */

export function TalentTab({user, cvs}: {user: Parse.User; cvs: {id: string; title: string}[]}) {
  const t = useTranslations('Talent');
  const te = useTranslations('Editor');
  const [post, setPost] = useState<Parse.Object | null>(null);
  const [offers, setOffers] = useState<Parse.Object[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    role: '', field: 'Engineering', pitch: '', skills: '',
    salaryMin: '', salaryMax: '', salaryCurrency: 'EUR',
    location: '', remote: true, availability: 'immediately',
    experienceYears: '', cvId: '', status: 'open',
  });

  const load = () => {
    initParse();
    const pq = new Parse.Query('TalentPost');
    pq.equalTo('owner', user);
    const oq = new Parse.Query('TalentOffer');
    oq.equalTo('toUser', user);
    oq.descending('createdAt');
    oq.include('company');
    Promise.all([pq.first(), oq.find()])
      .then(([p, o]) => {
        if (p) {
          setPost(p);
          setForm({
            role: p.get('role') || '', field: p.get('field') || 'Engineering',
            pitch: p.get('pitch') || '', skills: (p.get('skills') || []).join(', '),
            salaryMin: p.get('salaryMin')?.toString() || '', salaryMax: p.get('salaryMax')?.toString() || '',
            salaryCurrency: p.get('salaryCurrency') || 'EUR', location: p.get('location') || '',
            remote: !!p.get('remote'), availability: p.get('availability') || 'immediately',
            experienceYears: p.get('experienceYears')?.toString() || '',
            cvId: (p.get('cv') as Parse.Object | undefined)?.id || '', status: p.get('status') || 'open',
          });
        }
        setOffers(o);
      })
      .finally(() => setLoading(false));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [user.id]);

  async function save() {
    setSaving(true);
    try {
      const p = post ?? new Parse.Object('TalentPost');
      p.set('owner', user);
      p.set('role', form.role);
      p.set('field', form.field);
      p.set('pitch', form.pitch);
      p.set('skills', form.skills.split(',').map((s) => s.trim()).filter(Boolean));
      p.set('salaryMin', Number(form.salaryMin) || 0);
      p.set('salaryMax', Number(form.salaryMax) || 0);
      p.set('salaryCurrency', form.salaryCurrency);
      p.set('location', form.location);
      p.set('remote', form.remote);
      p.set('availability', form.availability);
      p.set('experienceYears', Number(form.experienceYears) || 0);
      p.set('status', form.status);
      if (form.cvId) {
        const cv = new Parse.Object('CV');
        cv.id = form.cvId;
        p.set('cv', cv);
      }
      p.setACL(pubReadOwnerWrite(user));
      await p.save();
      setPost(p);
    } finally {
      setSaving(false);
    }
  }

  async function setOfferStatus(o: Parse.Object, status: 'accepted' | 'declined') {
    o.set('status', status);
    await o.save();
    setOffers((list) => list.map((x) => (x.id === o.id ? o : x)));
    const from = o.get('fromUser') as Parse.User | undefined;
    if (from?.id) {
      void pushNotification(from, status === 'accepted' ? 'offerAccepted' : 'offerDeclined', o.get('post')?.get?.('role'));
    }
  }

  if (loading) return <div className="flex justify-center py-16"><Spinner className="h-8 w-8" /></div>;

  return (
    <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_360px]">
      {/* Listing form */}
      <div className="rounded-lg border border-zinc-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-alt text-base font-medium text-zinc-950">{t('postTitle')}</h3>
          <button
            type="button"
            onClick={() => setForm((f) => ({...f, status: f.status === 'open' ? 'paused' : 'open'}))}
            className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide transition ${
              form.status === 'open' ? 'bg-[#ffd900] text-zinc-950' : 'bg-zinc-200 text-zinc-500'
            }`}
          >
            {form.status === 'open' ? `● ${t('statusOpen')}` : `○ ${t('statusPaused')}`}
          </button>
        </div>
        <p className="mt-1 text-xs text-zinc-500">{t('postSub')}</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className={label}>{t('role')}</label>
            <input className={input} value={form.role} placeholder={t('rolePh')} onChange={(e) => setForm({...form, role: e.target.value})} />
          </div>
          <div>
            <label className={label}>{t('field')}</label>
            <select className={input} value={form.field} onChange={(e) => setForm({...form, field: e.target.value})}>
              {FIELD_TAGS.map((f) => <option key={f} value={f}>{fldName(t, f)}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={label}>{t('skills')}</label>
            <input className={input} value={form.skills} placeholder={t('skillsPh')} onChange={(e) => setForm({...form, skills: e.target.value})} />
          </div>
          <div className="sm:col-span-2 grid grid-cols-3 gap-3">
            <div>
              <label className={label}>{t('salMin')}</label>
              <input className={input} type="number" value={form.salaryMin} onChange={(e) => setForm({...form, salaryMin: e.target.value})} />
            </div>
            <div>
              <label className={label}>{t('salMax')}</label>
              <input className={input} type="number" value={form.salaryMax} onChange={(e) => setForm({...form, salaryMax: e.target.value})} />
            </div>
            <div>
              <label className={label}>{t('salCur')}</label>
              <select className={input} value={form.salaryCurrency} onChange={(e) => setForm({...form, salaryCurrency: e.target.value})}>
                {['EUR', 'USD', 'DZD', 'GBP'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={label}>{t('location')}</label>
            <input className={input} value={form.location} placeholder={t('locationPh')} onChange={(e) => setForm({...form, location: e.target.value})} />
            <label className="mt-2 flex items-center gap-2 text-xs font-medium text-zinc-700">
              <input type="checkbox" checked={form.remote} onChange={(e) => setForm({...form, remote: e.target.checked})} className="h-4 w-4 accent-[#ffd900]" />
              {t('remoteOk')}
            </label>
          </div>
          <div>
            <label className={label}>{t('availability')}</label>
            <select className={input} value={form.availability} onChange={(e) => setForm({...form, availability: e.target.value as typeof AVAILABILITY[number]})}>
              {AVAILABILITY.map((a) => <option key={a} value={a}>{t(`av_${a}`)}</option>)}
            </select>
          </div>
          <div>
            <label className={label}>{t('expYears')}</label>
            <input className={input} type="number" value={form.experienceYears} onChange={(e) => setForm({...form, experienceYears: e.target.value})} />
          </div>
          <div>
            <label className={label}>{t('cvLink')}</label>
            <select className={input} value={form.cvId} onChange={(e) => setForm({...form, cvId: e.target.value})}>
              <option value="">{t('cvNone')}</option>
              {cvs.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={label}>{t('pitch')}</label>
            <SmartTextarea
              minH="min-h-24"
              value={form.pitch}
              placeholder={t('pitchPh')}
              onChange={(v) => setForm({...form, pitch: v})}
              labels={{bullet: te('toolBullet'), dash: te('toolDash'), metric: te('toolMetric'), verbs: te('toolVerbs'), ai: te('aiSuggest')}}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={saving || !form.role.trim()}
          className="mt-4 rounded-full bg-zinc-950 px-7 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[#ffd900] transition hover:bg-zinc-800 disabled:opacity-50"
        >
          {saving ? t('saving') : post ? t('savePost') : t('publishPost')}
        </button>
      </div>

      {/* Offers received */}
      <div className="rounded-lg border border-zinc-200 bg-white">
        <p className="border-b border-zinc-100 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.08em] text-zinc-900">
          {t('offersIn')} {offers.length > 0 && `(${offers.length})`}
        </p>
        {offers.length === 0 ? (
          <p className="p-5 text-sm text-zinc-400">{t('noOffers')}</p>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {offers.map((o) => (
              <li key={o.id} className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-zinc-950">
                    {(o.get('company')?.get?.('name') as string) || t('aCompany')}
                  </p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    o.get('status') === 'accepted' ? 'bg-[#027564]/15 text-[#027564]'
                    : o.get('status') === 'declined' ? 'bg-zinc-200 text-zinc-500'
                    : 'bg-[#ffd900]/40 text-zinc-800'
                  }`}>
                    {t(`of_${o.get('status') || 'pending'}`)}
                  </span>
                </div>
                {o.get('salaryOffer') && <p className="mt-1 text-xs font-medium text-zinc-600">{o.get('salaryOffer')}</p>}
                {o.get('message') && <p className="mt-1.5 text-xs leading-5 text-zinc-500">{o.get('message')}</p>}
                {o.get('status') === 'pending' && (
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => setOfferStatus(o, 'accepted')} className="rounded-full bg-zinc-950 px-4 py-1.5 text-[11px] font-bold text-[#ffd900] transition hover:bg-zinc-800">
                      {t('accept')}
                    </button>
                    <button type="button" onClick={() => setOfferStatus(o, 'declined')} className="rounded-full border border-zinc-300 px-4 py-1.5 text-[11px] font-bold text-zinc-600 transition hover:border-zinc-950">
                      {t('decline')}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Employer side — browse talent + send offers                        */
/* ------------------------------------------------------------------ */

export function TalentPool({user, myJobs}: {user: Parse.User; myJobs: Parse.Object[]}) {
  const t = useTranslations('Talent');
  const te = useTranslations('Editor');
  const [posts, setPosts] = useState<Parse.Object[]>([]);
  const [loading, setLoading] = useState(true);
  const [offerFor, setOfferFor] = useState<Parse.Object | null>(null);
  const [msg, setMsg] = useState('');
  const [sal, setSal] = useState('');
  const [jobId, setJobId] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    initParse();
    const q = new Parse.Query('TalentPost');
    q.equalTo('status', 'open');
    q.descending('createdAt');
    q.limit(50);
    q.include('owner');
    q.find()
      .then(setPosts)
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  async function sendOffer() {
    if (!offerFor) return;
    setSending(true);
    try {
      const cq = new Parse.Query('Company');
      cq.equalTo('owner', user);
      const company = await cq.first();
      const o = new Parse.Object('TalentOffer');
      o.set('post', offerFor);
      o.set('toUser', offerFor.get('owner'));
      o.set('fromUser', user);
      if (company) o.set('company', company);
      if (jobId) {
        const j = new Parse.Object('Job');
        j.id = jobId;
        o.set('job', j);
      }
      o.set('message', msg);
      o.set('salaryOffer', sal);
      o.set('status', 'pending');
      const acl = new Parse.ACL();
      acl.setReadAccess(user, true);
      acl.setWriteAccess(user, true);
      acl.setReadAccess(offerFor.get('owner'), true);
      acl.setWriteAccess(offerFor.get('owner'), true);
      o.setACL(acl);
      await o.save();
      void pushNotification(offerFor.get('owner'), 'talentOffer', offerFor.get('role'));
      setOfferFor(null);
      setMsg('');
      setSal('');
      setJobId('');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mt-8">
      <h3 className="font-alt text-sm font-medium text-zinc-950">{t('poolTitle')}</h3>
      <p className="mt-1 text-xs text-zinc-500">{t('poolSub')}</p>
      {loading ? (
        <div className="flex justify-center py-10"><Spinner className="h-7 w-7" /></div>
      ) : posts.length === 0 ? (
        <p className="mt-3 rounded-lg border border-zinc-200 bg-white p-5 text-sm text-zinc-400">{t('poolEmpty')}</p>
      ) : (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {posts.filter((p) => p.get('owner')?.id !== user.id).map((p) => {
            const salMin = p.get('salaryMin') as number | undefined;
            const salMax = p.get('salaryMax') as number | undefined;
            const cur = (p.get('salaryCurrency') as string) || '';
            return (
              <div key={p.id} className="rounded-lg border border-zinc-200 bg-white p-5 transition hover:border-zinc-950">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-zinc-950">{p.get('role')}</p>
                  <span className="shrink-0 rounded-full bg-[#ffd900]/30 px-2 py-0.5 text-[10px] font-bold uppercase text-zinc-700">
                    {fldName(t, p.get('field'))}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  {[
                    (p.get('owner')?.get?.('fullName') as string) || t('aSeeker'),
                    p.get('experienceYears') ? t('yearsExp', {n: p.get('experienceYears')}) : '',
                    p.get('location'),
                    p.get('remote') ? t('remoteOk') : '',
                  ].filter(Boolean).join(' · ')}
                </p>
                {(salMin || salMax) && (
                  <p className="mt-1 text-xs font-semibold text-zinc-800">
                    {cur}{salMin?.toLocaleString() ?? '—'} – {cur}{salMax?.toLocaleString() ?? '—'}
                  </p>
                )}
                {p.get('pitch') && <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-zinc-500">{p.get('pitch')}</p>}
                <div className="mt-2 flex flex-wrap gap-1">
                  {((p.get('skills') as string[]) || []).slice(0, 5).map((s) => (
                    <span key={s} className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">{s}</span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setOfferFor(p)}
                  className="mt-3 w-full rounded-full bg-zinc-950 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[#ffd900] transition hover:bg-zinc-800"
                >
                  {t('sendOffer')}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Send-offer dialog */}
      {offerFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm" onClick={() => setOfferFor(null)}>
          <div className="w-full max-w-md rounded-lg border border-zinc-200 bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-semibold text-zinc-950">{t('offerTitle', {role: offerFor.get('role')})}</h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className={label}>{t('offerJob')}</label>
                <select className={input} value={jobId} onChange={(e) => setJobId(e.target.value)}>
                  <option value="">{t('offerJobNone')}</option>
                  {myJobs.map((j) => <option key={j.id} value={j.id}>{j.get('title')}</option>)}
                </select>
              </div>
              <div>
                <label className={label}>{t('offerSalary')}</label>
                <input className={input} value={sal} placeholder={t('offerSalaryPh')} onChange={(e) => setSal(e.target.value)} />
              </div>
              <div>
                <label className={label}>{t('offerMsg')}</label>
                <SmartTextarea
                  minH="min-h-24"
                  value={msg}
                  placeholder={t('offerMsgPh')}
                  onChange={setMsg}
                  labels={{bullet: te('toolBullet'), dash: te('toolDash'), metric: te('toolMetric'), verbs: te('toolVerbs'), ai: te('aiSuggest')}}
                />
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={sendOffer}
                disabled={sending}
                className="rounded-full bg-zinc-950 px-6 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[#ffd900] transition hover:bg-zinc-800 disabled:opacity-50"
              >
                {sending ? t('sending') : t('confirmOffer')}
              </button>
              <button type="button" onClick={() => setOfferFor(null)} className="rounded-full border border-zinc-300 px-5 py-2.5 text-xs font-bold text-zinc-600 transition hover:border-zinc-950">
                {t('cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
