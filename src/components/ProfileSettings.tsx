'use client';

import {useEffect, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link, useRouter} from '@/i18n/navigation';
import Parse, {initParse} from '@/lib/parse';
import Wordmark from './Wordmark';
import Spinner from './Spinner';

const inputClass =
  'w-full rounded-xl border-2 border-zinc-900/85 bg-white px-4 py-3 text-sm font-medium text-zinc-900 placeholder-zinc-400 outline-none transition focus:border-[#027564] focus:ring-4 focus:ring-[#027564]/15';

const labelClass =
  'mb-2 block font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-500';

export default function ProfileSettings() {
  const t = useTranslations('Profile');
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [user, setUser] = useState<Parse.User | null>(null);
  const [fullName, setFullName] = useState('');
  const [headline, setHeadline] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [bio, setBio] = useState('');
  const [cvs, setCvs] = useState<Parse.Object[]>([]);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    initParse();
    const u = Parse.User.current();
    if (!u) {
      router.replace('/login');
      return;
    }
    const timer = setTimeout(async () => {
      setUser(u);
      setFullName(u.get('fullName') || '');
      setHeadline(u.get('headline') || '');
      setPhone(u.get('phone') || '');
      setLocation(u.get('location') || '');
      setLinkedin(u.get('linkedin') || '');
      setBio(u.get('bio') || '');
      setAvatarUrl(u.get('avatarUrl') || '');
      const mine = await new Parse.Query('CV')
        .equalTo('owner', u)
        .descending('updatedAt')
        .limit(20)
        .find()
        .catch(() => []);
      setCvs(mine as Parse.Object[]);
    }, 0);
    return () => clearTimeout(timer);
  }, [router]);

  async function uploadAvatar(file: File) {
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
      if (!res.ok) return;
      const {url} = await res.json();
      if (url) {
        setAvatarUrl(url);
        user.set('avatarUrl', url);
        await user.save();
      }
    } catch {
      // keep current avatar on failure
    } finally {
      setUploading(false);
    }
  }

  async function removeAvatar() {
    if (!user) return;
    setAvatarUrl('');
    user.unset('avatarUrl');
    await user.save();
  }

  async function save() {
    if (!user) return;
    setSaving(true);
    setSaved(false);
    try {
      user.set('fullName', fullName.trim());
      user.set('headline', headline.trim());
      user.set('phone', phone.trim());
      user.set('location', location.trim());
      user.set('linkedin', linkedin.trim());
      user.set('bio', bio.trim());
      await user.save();
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-100">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  const isEmployer = user.get('accountType') === 'employer';

  return (
    <div className="min-h-screen bg-zinc-100">
      {/* strong grey chrome — matches dashboard */}
      <header className="bg-zinc-800">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href="/app" aria-label="Risette" className="flex items-center gap-3">
            <Wordmark dark size="text-[1.1rem]" />
          </Link>
          <Link
            href="/app"
            className="font-ui text-[11px] font-bold uppercase tracking-[0.12em] text-white/70 transition hover:text-white"
          >
            ← {t('backToDash')}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-10">
        <h1 className="font-alt text-3xl font-medium tracking-tight text-zinc-950">{t('profileTitle')}</h1>
        <p className="mt-1.5 text-sm text-zinc-500">{t('profileSub')}</p>

        {/* Avatar block */}
        <div className="mt-8 flex items-center gap-5 rounded-2xl border-2 border-zinc-900/10 bg-white p-5">
          <button
            onClick={() => fileRef.current?.click()}
            className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-zinc-300 bg-zinc-50 transition hover:border-[#027564]"
          >
            {uploading ? (
              <Spinner className="h-5 w-5 text-zinc-400" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl || '/default-avatar.png'} alt="" className="h-full w-full object-cover" />
            )}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void uploadAvatar(f);
              e.target.value = '';
            }}
          />
          <div>
            <p className="font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-900">{t('avatar')}</p>
            <p className="mt-1 text-xs text-zinc-400">{t('avatarHint')}</p>
            <div className="mt-2.5 flex gap-2">
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="h-9 rounded-full bg-zinc-950 px-4 font-ui text-[11px] font-bold uppercase tracking-[0.1em] text-[#ffd900] transition hover:bg-zinc-800 disabled:opacity-50"
              >
                {t('uploadPhoto')}
              </button>
              {avatarUrl && (
                <button
                  onClick={removeAvatar}
                  className="h-9 rounded-full border border-zinc-300 px-4 font-ui text-[11px] font-bold uppercase tracking-[0.1em] text-zinc-500 transition hover:border-red-400 hover:text-red-600"
                >
                  {t('removePhoto')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Fields */}
        <div className="mt-5 space-y-5 rounded-2xl border-2 border-zinc-900/10 bg-white p-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="fullName" className={labelClass}>{t('fullName')}</label>
              <input id="fullName" className={inputClass} value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="headline" className={labelClass}>{t('headline')}</label>
              <input id="headline" className={inputClass} value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g. Senior Product Designer" />
            </div>
            <div>
              <label htmlFor="phone" className={labelClass}>{t('phone')}</label>
              <input id="phone" className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <label htmlFor="location" className={labelClass}>{t('locationLabel')}</label>
              <input id="location" className={inputClass} value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="linkedin" className={labelClass}>{t('linkedin')}</label>
              <input id="linkedin" className={inputClass} value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="linkedin.com/in/you" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="bio" className={labelClass}>{t('bio')}</label>
              <textarea id="bio" rows={3} className={`${inputClass} resize-y`} value={bio} onChange={(e) => setBio(e.target.value)} placeholder={t('bioPh')} />
            </div>
            <div>
              <label className={labelClass}>{t('accountTypeLabel')}</label>
              <div className="flex h-[50px] items-center rounded-xl border-2 border-zinc-200 bg-zinc-50 px-4 text-sm font-medium text-zinc-500">
                {isEmployer ? t('accountEmployer') : t('accountSeeker')}
              </div>
            </div>
            <div>
              <label className={labelClass}>{t('emailLabel')}</label>
              <div className="flex h-[50px] items-center rounded-xl border-2 border-zinc-200 bg-zinc-50 px-4 text-sm font-medium text-zinc-500" title={t('emailLocked')}>
                {user.getEmail()}
              </div>
            </div>
          </div>
        </div>

        {/* My CVs — fast apply */}
        {!isEmployer && (
          <div className="mt-5 rounded-2xl border-2 border-zinc-900/10 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-900">{t('myCvs')}</p>
              <Link href="/app/cv/new" className="font-ui text-[11px] font-bold uppercase tracking-[0.1em] text-[#027564] transition hover:text-[#015c4f]">
                + {t('newCv')}
              </Link>
            </div>
            <p className="mt-1 text-xs text-zinc-400">{t('cvsHint')}</p>
            {cvs.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-zinc-300 px-4 py-3 text-sm text-zinc-400">{t('noCvs')}</p>
            ) : (
              <ul className="mt-3 divide-y divide-zinc-100">
                {cvs.map((cv) => (
                  <li key={cv.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-[#ffd900]">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                          <path d="M6 2h9l5 5v15H6zM14 2v6h6" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-800">{cv.get('title') || '—'}</p>
                        <p className="text-[11px] text-zinc-400">
                          {cv.updatedAt?.toLocaleDateString?.() ?? ''}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/app/cv/${cv.id}/edit`}
                      className="shrink-0 rounded-full border-2 border-zinc-900/85 px-3.5 py-1 font-ui text-[10px] font-bold uppercase tracking-[0.08em] text-zinc-800 transition hover:bg-zinc-950 hover:text-[#ffd900]"
                    >
                      {t('editCv')}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center gap-4">
          <button
            onClick={save}
            disabled={saving}
            className="flex h-11 items-center justify-center rounded-full bg-[#027564] px-8 font-ui text-xs font-bold uppercase tracking-[0.12em] text-white shadow-md shadow-[#027564]/25 transition hover:-translate-y-px hover:bg-[#015c4f] disabled:translate-y-0 disabled:opacity-60"
          >
            {saving ? t('saving') : t('save')}
          </button>
          {saved && (
            <span className="flex items-center gap-1.5 text-sm font-medium text-[#027564]">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              {t('saved')}
            </span>
          )}
        </div>
      </main>
    </div>
  );
}
