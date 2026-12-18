import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';

async function currentYear() {
  'use cache';
  return new Date().getFullYear();
}

export default async function Footer() {
  const t = await getTranslations('Footer');
  const year = await currentYear();

  const columns: {title: string; links: {label: string; href: string}[]}[] = [
    {
      title: t('product'),
      links: [
        {label: t('templates'), href: '/#templates'},
        {label: t('jobs'), href: '/#jobs'},
        {label: t('pricing'), href: '/#pricing'},
      ],
    },
    {
      title: t('account'),
      links: [
        {label: t('login'), href: '/login'},
        {label: t('signup'), href: '/signup'},
        {label: t('dashboard'), href: '/app'},
      ],
    },
    {
      title: t('legal'),
      links: [
        {label: t('privacy'), href: '/privacy'},
        {label: t('terms'), href: '/terms'},
        {label: t('refunds'), href: '/refund-policy'},
      ],
    },
  ];

  const legalLinks = [
    {label: t('aboutUs'), href: '/#features'},
    {label: t('termsCond'), href: '/terms'},
    {label: t('privacyPol'), href: '/privacy'},
    {label: t('affiliates'), href: '/#pricing'},
    {label: t('contactUs'), href: 'mailto:hello@risette.app'},
    {label: t('faqs'), href: '/#pricing'},
    {label: t('accessibility'), href: '/'},
    {label: t('cookies'), href: '/privacy'},
    {label: t('sitemap'), href: '/'},
  ];

  const socials = [
    {
      label: 'Facebook',
      href: 'https://facebook.com',
      icon: (
        <path d="M13.5 21v-7h2.4l.6-3h-3V9.1c0-.9.3-1.5 1.6-1.5H16V5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9V11H7v3h3v7h3.5Z" fill="currentColor" stroke="none" />
      ),
    },
    {
      label: 'Pinterest',
      href: 'https://pinterest.com',
      icon: (
        <path d="M12 4a8 8 0 0 0-2.9 15.5c-.1-.6-.2-1.6 0-2.3l1.1-4.7s-.3-.6-.3-1.4c0-1.3.8-2.3 1.7-2.3.8 0 1.2.6 1.2 1.3 0 .8-.5 2-.8 3.1-.2.9.5 1.7 1.4 1.7 1.7 0 3-1.8 3-4.4 0-2.3-1.7-3.9-4-3.9a4.2 4.2 0 0 0-4.3 4.2c0 .8.3 1.7.7 2.2.1.1.1.2.1.3l-.3 1.1c0 .2-.2.2-.4.1-1.2-.6-2-2.4-2-3.9 0-3.2 2.3-6.1 6.7-6.1 3.5 0 6.3 2.5 6.3 5.9 0 3.5-2.2 6.3-5.3 6.3-1 0-2-.5-2.3-1.2l-.6 2.4c-.2.9-.8 2-1.2 2.7A8 8 0 1 0 12 4Z" fill="currentColor" stroke="none" />
      ),
    },
    {
      label: 'LinkedIn',
      href: 'https://linkedin.com',
      icon: (
        <path d="M7 8.5H4.5V19H7V8.5Zm.3-3.7a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM13 19v-5.3c0-.3 0-.6.1-.8.2-.6.7-1.2 1.5-1.2 1 0 1.4.8 1.4 2V19h2.5v-5.7c0-2.3-1.2-3.4-2.9-3.4-1.3 0-1.9.7-2.2 1.3V8.5h-2.9c0 .7 0 10.5 0 10.5H13Z" fill="currentColor" stroke="none" />
      ),
    },
  ];

  return (
    <footer>
      {/* Red band — echoes the IESE "Questions?" block */}
      <div className="bg-[#027564]">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 lg:grid-cols-[1fr_2fr]">
          <div>
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
              <rect x="2" y="14" width="5" height="7" rx="2" />
              <rect x="17" y="14" width="5" height="7" rx="2" />
              <path d="M20 19a2 2 0 0 1-2 2h-3" />
            </svg>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-white">
              {t('questions')}
            </h2>
            <p className="mt-1.5 text-white/80">{t('happyToHelp')}</p>
            <a
              href="mailto:hello@risette.app"
              className="mt-6 inline-flex items-center gap-2 rounded bg-zinc-950 px-5 py-3 text-xs font-ui font-bold uppercase tracking-[0.12em] text-white shadow-md transition-all duration-200 hover:-translate-y-px hover:bg-zinc-800 hover:shadow-lg"
            >
              {t('getInTouch')}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 12h14m0 0-6-6m6 6-6 6" />
              </svg>
            </a>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-ui font-bold uppercase tracking-[0.14em] text-white">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link
                        href={link.href}
                        className="link-wave-light text-sm text-white/75 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Bottom strip — centered legal links + socials, like the reference */}
      <div className="bg-zinc-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-7 px-6 py-12">
          <nav className="flex max-w-4xl flex-wrap items-center justify-center gap-x-3 gap-y-2">
            {legalLinks.map((link, i) => (
              <span key={link.label} className="flex items-center gap-3">
                {i > 0 && <span className="h-3 w-px bg-white/20" aria-hidden="true" />}
                <a
                  href={link.href}
                  className="font-ui text-[11px] font-semibold uppercase tracking-[0.1em] text-white/80 transition-colors hover:text-white"
                >
                  {link.label}
                </a>
              </span>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 text-white/80 transition hover:border-white hover:text-white"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  {s.icon}
                </svg>
              </a>
            ))}
          </div>
          <div className="flex max-w-3xl flex-col items-center gap-1.5 text-center">
            <span className="text-xs font-medium text-zinc-400">
              © {year} Risette Ltd. {t('rights')}
            </span>
            <span className="text-[10px] leading-4 text-zinc-500">
              {t('legalEntity')}
            </span>
            <span className="text-[10px] leading-4 text-zinc-600">
              {t('trademark')}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
