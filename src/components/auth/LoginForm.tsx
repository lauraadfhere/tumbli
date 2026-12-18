'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link, useRouter} from '@/i18n/navigation';
import {logIn} from '@/lib/auth';
import Wordmark from '@/components/Wordmark';
import Spinner from '@/components/Spinner';

const inputClass =
  'w-full rounded-none border-2 border-zinc-900/85 bg-white px-4 py-3 text-sm font-medium text-zinc-900 placeholder-zinc-400 outline-none transition focus:border-[#027564] focus:ring-4 focus:ring-[#027564]/15';

function SocialButton({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-11 w-full items-center gap-3 rounded-none border-2 border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-800 transition hover:border-zinc-950"
    >
      <span className="flex h-5 w-5 shrink-0 items-center justify-center">{icon}</span>
      <span className="flex-1 text-center">{label}</span>
    </button>
  );
}

const GoogleIcon = (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
  </svg>
);

const FacebookIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#1877F2"
      d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3v-3.5h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 1-2 1.9v2.2h3.4l-.6 3.5h-2.8v8.4A12 12 0 0 0 24 12z"
    />
  </svg>
);

const AppleIcon = (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="#09090b" aria-hidden="true">
    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8.98-.2 1.92-.83 3.2-.75 1.19.1 2.08.57 2.7 1.44-2.48 1.48-2.07 4.76.44 5.66-.5 1.3-1.12 2.57-2.42 3.82l-.03.02.03-.02zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
  </svg>
);

export default function LoginForm() {
  const t = useTranslations('Auth');
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await logIn(email.trim(), password);
      router.push('/app');
      router.refresh();
    } catch (err) {
      const code = (err as {code?: number}).code;
      setError(code === 101 ? t('errorInvalid') : t('errorGeneric'));
      setLoading(false);
    }
  }

  async function demoLogin(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setLoading(true);
    try {
      await logIn(demoEmail, demoPassword);
      router.push('/app');
      router.refresh();
    } catch {
      setError(t('errorGeneric'));
      setLoading(false);
    }
  }

  return (
    <div className="fade-up w-full max-w-sm">
      <div className="border-2 border-zinc-900/10 bg-white p-8 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.18)]">
        <div className="text-center">
          <Link href="/" aria-label="Risette home" className="inline-block">
            <Wordmark size="text-[1.6rem]" />
          </Link>
          <h1 className="mt-5 font-alt text-2xl font-medium tracking-tight text-zinc-950">
            {t('welcomeBack')}
          </h1>
        </div>

        {/* Social providers */}
        <div className="mt-6 space-y-2.5">
          <SocialButton icon={GoogleIcon} label={t('continueGoogle')} onClick={() => setError(t('socialSoon'))} />
          <SocialButton icon={FacebookIcon} label={t('continueFacebook')} onClick={() => setError(t('socialSoon'))} />
          <SocialButton icon={AppleIcon} label={t('continueApple')} onClick={() => setError(t('socialSoon'))} />
        </div>

        {/* OR divider */}
        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-zinc-200" />
          <span className="text-[10px] font-ui font-bold uppercase tracking-[0.18em] text-zinc-400">{t('orText')}</span>
          <span className="h-px flex-1 bg-zinc-200" />
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 rounded-none border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              <svg
                width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" aria-hidden="true" className="mt-0.5 shrink-0"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4m0 4h.01" />
              </svg>
              {error}
            </div>
          )}
          <div>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder={`${t('email')}*`}
              aria-label={t('email')}
            />
          </div>
          <div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} pe-11`}
                placeholder={`${t('password')}*`}
                aria-label={t('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute end-0 top-0 flex h-full w-11 items-center justify-center text-zinc-400 transition-colors hover:text-zinc-700"
              >
                {showPassword ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c6.5 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19M6.61 6.61A13.5 13.5 0 0 0 2 12s3.5 8 10 8a9.9 9.9 0 0 0 5.39-1.61" />
                    <path d="m2 2 20 20" />
                    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                  </svg>
                )}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-none border-2 border-zinc-900/85 bg-white text-sm font-ui font-bold uppercase tracking-[0.08em] text-zinc-900 transition hover:bg-zinc-950 hover:text-[#ffd900] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Spinner className="h-4 w-4" />
                {t('verifying')}
              </>
            ) : (
              t('loginButton')
            )}
          </button>
        </form>

        <div className="mt-4 text-center">
          <Link
            href="/login"
            className="link-wave text-sm font-semibold text-zinc-900"
          >
            {t('forgot')}
          </Link>
        </div>

        {/* Demo access */}
        <div className="mt-5 border-t border-zinc-200 pt-5">
          <p className="text-center font-ui text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-400">
            {t('demoTitle')}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => demoLogin('demo@itool.dev', 'ItoolDemo2024!')}
              className="flex h-10 items-center justify-center rounded-none border-2 border-zinc-900/85 text-[11px] font-ui font-bold uppercase tracking-[0.1em] text-zinc-900 transition hover:bg-zinc-950 hover:text-[#ffd900] disabled:opacity-50"
            >
              {t('demoSeeker')}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => demoLogin('hiring@itool.dev', 'ItoolHire2024!')}
              className="flex h-10 items-center justify-center rounded-none border-2 border-[#027564] text-[11px] font-ui font-bold uppercase tracking-[0.1em] text-[#027564] transition hover:bg-[#027564] hover:text-white disabled:opacity-50"
            >
              {t('demoEmployer')}
            </button>
          </div>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-zinc-500">
        {t('noAccount')}{' '}
        <Link href="/signup" className="link-wave font-semibold text-zinc-900">
          {t('signup')}
        </Link>
      </p>
    </div>
  );
}
