'use client';

import {useState} from 'react';
import {useTranslations, useLocale} from 'next-intl';
import {Link, useRouter} from '@/i18n/navigation';
import {signUp, type AccountType} from '@/lib/auth';
import {pushNotification} from '@/lib/notify';
import Parse from '@/lib/parse';
import Wordmark from '@/components/Wordmark';
import Spinner from '@/components/Spinner';

const inputClass =
  'w-full rounded-none border-2 border-zinc-900/85 bg-white px-4 py-3 text-sm font-medium text-zinc-900 placeholder-zinc-400 outline-none transition focus:border-[#027564] focus:ring-4 focus:ring-[#027564]/15';

const labelClass =
  'mb-2 block font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-500';

export default function SignupForm() {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const router = useRouter();
  const [accountType, setAccountType] = useState<AccountType>('candidate');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signUp({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        accountType,
        locale,
      });
      const u = Parse.User.current();
      if (u) await pushNotification(u, 'welcome');
      router.push('/app');
      router.refresh();
    } catch (err) {
      setError((err as {message?: string}).message || t('errorGeneric'));
      setLoading(false);
    }
  }

  return (
    <div className="fade-up w-full max-w-sm">
      <div className="mb-8 text-center lg:text-start">
        <Link href="/" aria-label="Risette home" className="inline-block">
          <Wordmark />
        </Link>
        <h1 className="mt-6 font-alt text-3xl font-medium tracking-tight text-zinc-950">
          {t('signupTitle')}
        </h1>
        <p className="mt-1.5 text-sm text-zinc-500">{t('signupSub')}</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-5">
        {error && (
          <div className="flex items-start gap-2.5 rounded-none border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4m0 4h.01" />
            </svg>
            {error}
          </div>
        )}
        <div>
          <span className={labelClass}>{t('iAm')}</span>
          <div className="grid grid-cols-2 gap-3">
            {(['candidate', 'employer'] as const).map((type) => {
              const active = accountType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setAccountType(type)}
                  aria-pressed={active}
                  className={`rounded-none border-2 p-3.5 text-start transition ${
                    active
                      ? 'border-[#027564] bg-[#027564]/[0.06]'
                      : 'border-zinc-200 bg-white hover:border-zinc-400'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full border-2 transition-colors ${
                        active ? 'border-[#027564]' : 'border-zinc-300'
                      }`}
                    >
                      {active && <span className="h-2 w-2 rounded-full bg-[#027564]" />}
                    </span>
                    <span className="font-alt text-sm font-medium text-zinc-950">{t(type)}</span>
                  </span>
                  <span className="mt-1.5 block text-[11px] leading-4 text-zinc-500">
                    {t(`${type}Hint`)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <label htmlFor="fullName" className={labelClass}>
            {t('fullName')}
          </label>
          <input
            id="fullName"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClass}
            placeholder="Ada Marín"
          />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            {t('email')}
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>
            {t('password')}
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            placeholder={t('passwordHint')}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex h-12 w-full items-center justify-center rounded-none bg-[#027564] text-sm font-ui font-bold uppercase tracking-[0.08em] text-white shadow-md shadow-[#027564]/25 transition-all duration-200 hover:-translate-y-px hover:bg-[#015c4f] hover:shadow-lg disabled:translate-y-0 disabled:opacity-60"
        >
          {loading ? <Spinner className="h-5 w-5 text-white" /> : t('signupButton')}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-zinc-500 lg:text-start">
        {t('haveAccount')}{' '}
        <Link href="/login" className="link-wave font-semibold text-zinc-900">
          {t('login')}
        </Link>
      </p>
    </div>
  );
}
