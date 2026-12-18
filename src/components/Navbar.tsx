'use client';

import {useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link, useRouter} from '@/i18n/navigation';
import LanguageSwitcher from './LanguageSwitcher';
import Wordmark from './Wordmark';
import {useCurrentUser, logOut} from '@/lib/auth';

function Caret({light}: {light: boolean}) {
  return (
    <svg
      width="8"
      height="5"
      viewBox="0 0 10 7"
      fill={light ? '#fff' : '#027564'}
      aria-hidden="true"
      className="mt-px transition-transform duration-150 group-hover:rotate-180"
    >
      <path d="M5 7 0 0h10z" />
    </svg>
  );
}

const dropItemClass =
  'block px-4 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-[#027564]';

function NavDropdown({
  label,
  items,
  light,
}: {
  label: string;
  items: {label: string; href: string}[];
  light: boolean;
}) {
  return (
    <div className="group relative">
      <button
        className={`flex items-center gap-1 text-[11px] font-ui font-bold uppercase tracking-[0.15em] transition-colors ${
          light ? 'link-wave-light text-white/85 hover:text-white' : 'link-wave text-zinc-700 hover:text-zinc-950'
        }`}
      >
        {label}
        <Caret light={light} />
      </button>
      <div className="invisible absolute start-0 top-full pt-2.5 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
        {/* triangle pointer */}
        <span className="absolute start-4 top-[5px] z-10 h-2.5 w-2.5 rotate-45 border-l border-t border-zinc-200 bg-white" />
        <div className="w-48 overflow-hidden rounded border border-zinc-200 bg-white py-1.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)]">
          {items.map((item) => (
            <Link key={item.href + item.label} href={item.href} className={dropItemClass}>
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Navbar({lightHero = false}: {lightHero?: boolean}) {
  const t = useTranslations('Nav');
  const tp = useTranslations('Profile');
  const td = useTranslations('Dashboard');
  const user = useCurrentUser();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  async function handleLogout() {
    await logOut();
    router.push('/');
    router.refresh();
  }

  const onHero = !lightHero && !scrolled;
  const linkClass = `flex items-center gap-1 text-[11px] font-ui font-bold uppercase tracking-[0.15em] transition-colors ${
    onHero ? 'link-wave-light text-white/85 hover:text-white' : 'link-wave text-zinc-700 hover:text-zinc-950'
  }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        scrolled ? 'border-b border-zinc-950/10 bg-[#ffd900]/95 backdrop-blur-sm' : 'bg-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" aria-label="Risette home">
          <Wordmark dark={onHero} size="text-[1.4rem]" />
        </Link>
        <div className="hidden items-center gap-7 lg:flex">
          <NavDropdown
            light={onHero}
            label={t('resume')}
            items={[
              {label: t('ddBuildCv'), href: '/signup'},
              {label: t('ddTemplates'), href: '/templates'},
              {label: t('ddMyCvs'), href: '/app'},
            ]}
          />
          <Link href="/jobs" className={linkClass}>
            {t('findJobs')}
          </Link>
          <NavDropdown
            light={onHero}
            label={t('tools')}
            items={[
              {label: t('ddAtsCheck'), href: '/app/ats-check'},
              {label: t('ddCoverLetter'), href: '/app/cover-letter'},
            ]}
          />
          <NavDropdown
            light={onHero}
            label={t('organizations')}
            items={[
              {label: t('ddPostJob'), href: '/signup'},
              {label: t('ddEmployerPricing'), href: '/pricing'},
            ]}
          />
          <Link href="/pricing" className={linkClass}>
            {t('pricing')}
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSwitcher dark={onHero} />
          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                aria-label={tp('profileTitle')}
                className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-zinc-950 text-xs font-bold text-[#ffd900] ring-2 ring-transparent transition hover:ring-[#027564]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={(user.get('avatarUrl') as string) || '/default-avatar.png'} alt="" className="h-full w-full object-cover" />
              </button>
              {menuOpen && (
                <>
                  <button
                    aria-hidden="true"
                    className="fixed inset-0 z-10 cursor-default"
                    onClick={() => setMenuOpen(false)}
                    tabIndex={-1}
                  />
                  <div className="absolute end-0 top-11 z-20 w-56 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_24px_60px_-16px_rgba(0,0,0,0.3)]">
                    <div className="border-b border-zinc-100 px-4 py-3">
                      <p className="truncate text-sm font-semibold text-zinc-900">
                        {(user.get('fullName') as string | undefined) || user.getEmail()}
                      </p>
                      <p className="truncate text-[11px] text-zinc-400">{user.getEmail()}</p>
                    </div>
                    <div className="py-1.5">
                      <Link href="/app" onClick={() => setMenuOpen(false)} className={dropItemClass}>
                        {t('dashboard')}
                      </Link>
                      <Link href="/app/profile" onClick={() => setMenuOpen(false)} className={dropItemClass}>
                        {tp('profileTitle')}
                      </Link>
                      <Link href="/app/cover-letter" onClick={() => setMenuOpen(false)} className={dropItemClass}>
                        {td('coverLetter')}
                      </Link>
                    </div>
                    <div className="border-t border-zinc-100 py-1.5">
                      <button
                        onClick={() => { setMenuOpen(false); handleLogout(); }}
                        className="block w-full px-4 py-2 text-start text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-950"
                      >
                        {t('logout')}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className={`text-xs font-ui font-bold uppercase tracking-[0.1em] transition-colors ${
                  onHero
                    ? 'link-wave-light text-white/85 hover:text-white'
                    : 'link-wave text-zinc-700 hover:text-zinc-950'
                }`}
              >
                {t('login')}
              </Link>
              <Link
                href="/signup"
                className="text-xs font-ui font-bold uppercase tracking-[0.1em] text-zinc-950 underline decoration-[3px] decoration-[#027564] underline-offset-[5px] transition-colors hover:text-[#027564]"
              >
                {t('buildCta')}
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
