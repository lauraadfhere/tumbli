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
      fill={light ? '#fff' : '#18181b'}
      aria-hidden="true"
      className="mt-px transition-transform duration-150 group-hover:rotate-180"
    >
      <path d="M5 7 0 0h10z" />
    </svg>
  );
}

const dropItemClass =
  'block px-4 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-[var(--panel)] hover:text-zinc-950';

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
          light ? 'link-wave-light text-white/85 hover:text-white' : 'link-wave text-zinc-800 hover:text-zinc-950'
        }`}
      >
        {label}
        <Caret light={light} />
      </button>
      <div className="invisible absolute start-0 top-full pt-2.5 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
        <span className="absolute start-4 top-[5px] z-10 h-2.5 w-2.5 rotate-45 border-l border-t border-[var(--panel-rule)] bg-white" />
        <div className="site-header-dropdown w-52 overflow-hidden rounded py-1.5">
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
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  async function handleLogout() {
    await logOut();
    router.push('/');
    router.refresh();
  }

  /** Dark-surface hero (rare): white links. Yellow/paper hero: ink links. */
  const inkNav = lightHero || scrolled;
  const headerClass = [
    'site-header',
    scrolled ? 'site-header--scrolled' : lightHero ? 'site-header--solid' : 'site-header--hero',
  ].join(' ');

  const linkClass = `flex items-center gap-1 text-[11px] font-ui font-bold uppercase tracking-[0.15em] transition-colors ${
    inkNav ? 'link-wave text-zinc-800 hover:text-zinc-950' : 'link-wave-light text-white/85 hover:text-white'
  }`;

  return (
    <header className={headerClass}>
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" aria-label="Tumbli home">
          <Wordmark dark={!inkNav} size="text-[1.4rem]" />
        </Link>
        <div className="hidden items-center gap-7 lg:flex">
          <NavDropdown
            light={!inkNav}
            label={t('resume')}
            items={[
              {label: t('ddBuildCv'), href: '/app/cv/new'},
              {label: t('ddTemplates'), href: '/templates'},
              {label: t('ddMyCvs'), href: '/app'},
            ]}
          />
          <Link href="/jobs" className={linkClass}>
            {t('findJobs')}
          </Link>
          <NavDropdown
            light={!inkNav}
            label={t('tools')}
            items={[
              {label: t('ddAtsCheck'), href: '/app/ats-check'},
              {label: t('ddCoverLetter'), href: '/app/cover-letter'},
              {label: t('ddTemplates'), href: '/templates'},
              {label: t('ddBuildCv'), href: '/app/cv/new'},
            ]}
          />
          <NavDropdown
            light={!inkNav}
            label={t('organizations')}
            items={[
              {label: t('ddPostJob'), href: '/app/post-job'},
              {label: t('ddEmployerPricing'), href: '/pricing'},
            ]}
          />
          <Link href="/pricing" className={linkClass}>
            {t('pricing')}
          </Link>
          <Link href="/faq" className={linkClass}>
            FAQ
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSwitcher dark={!inkNav} />
          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                aria-label={tp('profileTitle')}
                className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-zinc-950 text-xs font-bold text-[#ffd900] shadow-[var(--elev-1)] ring-2 ring-zinc-950/10 transition hover:ring-zinc-950"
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
                  <div className="site-header-dropdown absolute end-0 top-11 z-20 w-56 overflow-hidden rounded-xl py-0">
                    <div className="border-b border-[var(--panel-rule)] px-4 py-3">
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
                      <Link href="/templates" onClick={() => setMenuOpen(false)} className={dropItemClass}>
                        {t('ddTemplates')}
                      </Link>
                    </div>
                    <div className="border-t border-[var(--panel-rule)] py-1.5">
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          handleLogout();
                        }}
                        className="block w-full px-4 py-2 text-start text-sm font-medium text-zinc-600 transition-colors hover:bg-[var(--panel)] hover:text-zinc-950"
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
              <Link href="/login" className={linkClass}>
                {t('login')}
              </Link>
              <Link
                href="/signup"
                className="depth-cta depth-cta--ink inline-flex items-center rounded px-3.5 py-2 text-[11px] font-ui font-bold uppercase tracking-[0.12em]"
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
