import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import Navbar from '@/components/Navbar';
import RotatingWord from '@/components/RotatingWord';
import Footer from '@/components/Footer';

import ScrollFloat from '@/components/ScrollFloat';
import TemplateCarousel from '@/components/TemplateCarousel';
import {WordCoverCard} from '@/components/CvCoverCard';
import {CV_TEMPLATES} from '@/lib/cv';
import {WORD_LIBRARY} from '@/lib/word-library';

function FeatureIcon({name}: {name: string}) {
  const paths: Record<string, React.ReactNode> = {
    featEditor: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />,
    featTemplates: (
      <>
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
      </>
    ),
    featAts: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    featJobs: (
      <>
        <path d="m4 4 7.07 16.97 2.51-7.39 7.39-2.51L4 4z" />
        <path d="m13.5 13.5 6 6" />
      </>
    ),
    featExport: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M12 18v-6m0 6-2.5-2.5M12 18l2.5-2.5" />
      </>
    ),
  };
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function RedCheck() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#18181b"
      strokeWidth="2.5"
      aria-hidden="true"
      className="mt-[3px] shrink-0"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export default async function HomePage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Landing');

  const sampleJobs = [
    {key: 'job1', tag: t('jobTagRemote')},
    {key: 'job2', tag: t('jobTagFull')},
    {key: 'job3', tag: t('jobTagContract')},
  ] as const;

  const features = [
    {key: 'featEditor'},
    {key: 'featTemplates'},
    {key: 'featAts'},
    {key: 'featJobs'},
    {key: 'featExport'},
  ] as const;

  const plans = [
    {
      name: t('planFreeName'),
      price: t('planFreePrice'),
      period: '',
      desc: t('planFreeDesc'),
      features: [t('planFree1'), t('planFree2'), t('planFree3'), t('planFree4')],
      featured: false,
      badge: null,
    },
    {
      name: t('planProName'),
      price: t('planProPrice'),
      period: t('planProPeriod'),
      desc: t('planProDesc'),
      features: [
        t('planPro1'),
        t('planPro2'),
        t('planPro3'),
        t('planPro4'),
        t('planPro5'),
      ],
      featured: true,
      badge: t('planProBadge'),
    },
    {
      name: t('planJobName'),
      price: t('planJobPrice'),
      period: t('planJobPeriod'),
      desc: t('planJobDesc'),
      features: [t('planJob1'), t('planJob2'), t('planJob3'), t('planJob4')],
      featured: false,
      badge: null,
    },
  ];

  return (
    <div className="site-shell site-shell--marketing flex min-h-screen flex-col">
      <Navbar lightHero />

      {/* Hero — full-bleed yellow band (krabben store-hero depth) */}
      <section className="depth-section--yellow relative pt-16">
        <div className="mx-auto max-w-3xl px-6 pb-12 pt-8 text-center sm:pt-10">
          {/* Paper-plane art with dotted trail */}
          <svg
            aria-hidden="true"
            viewBox="0 0 260 110"
            fill="none"
            stroke="#18181b"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mx-auto h-12 w-auto sm:h-14"
          >
            <path d="M30 78 C66 92 118 88 148 62" strokeDasharray="1 11" />
            <path d="M148 62 C160 48 152 34 138 38" strokeDasharray="1 11" />
            <path d="M120 28 L214 10 L172 58 Z" fill="#ffffff" />
            <path d="M120 28 L172 58 M214 10 L152 38" />
            <path d="M152 38 L166 76" />
            <path d="M52 30 L96 16 L76 46 Z" fill="#ffffff" />
            <path d="M52 30 L76 46" />
          </svg>
          <h1 className="mx-auto mt-3 max-w-3xl font-display text-balance text-[1.75rem] font-medium leading-[1.12] tracking-tight text-zinc-950 sm:text-[2.3rem] lg:text-[2.6rem]">
            {t('heroTitleA')}{' '}
            <RotatingWord
              words={[t('heroTag1'), t('heroTag2'), t('heroTag3')]}
              className="font-hand text-[1.12em]"
            />
          </h1>
          <p className="mx-auto mt-3 max-w-lg font-ui text-sm font-medium leading-6 text-zinc-800 sm:text-base sm:leading-7">
            {t('heroSub')}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
            <Link
              href="/signup"
              className="depth-cta depth-cta--ink group inline-flex items-center rounded px-6 py-2.5 text-xs font-ui font-bold uppercase tracking-[0.12em]"
            >
              <span className="relative pb-0.5">
                {t('ctaCv')}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 76 8"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1 start-0 h-[6px] w-full text-[#ffd900]/80 transition group-hover:text-white"
                >
                  <path
                    d="M1 5 Q 10.5 1, 19.5 5 T 38 5 T 56.5 5 T 75 5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </Link>
            <Link
              href="/signup"
              className="link-wave-dark px-1 py-1 text-xs font-ui font-bold uppercase tracking-[0.12em] text-zinc-950"
            >
              {t('ctaScore')}
            </Link>
          </div>
        </div>
        <a
          href="#features"
          aria-label={t('scrollBottom')}
          className="scroll-cue absolute bottom-4 left-6 hidden h-9 w-9 items-center justify-center rounded-full border border-zinc-950/30 text-zinc-950 transition-colors hover:border-zinc-950 md:flex"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rotate-90">
            <path d="m18 15-6-6-6 6" />
          </svg>
        </a>
      </section>

      {/* Sectors — depth tiles */}
      <section id="sectors" className="depth-section--paper">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="text-center">
            <h2 className="depth-heading mx-auto justify-center font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              {t('sectorsTitle')}
            </h2>
            <p className="mt-3 text-sm text-zinc-600">{t('sectorsSub')}</p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[
              {key: 'secEng', icon: <><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.8 2.8-2.1-.5-.5-2.1 2.4-3.2z" /></>},
              {key: 'secDesign', icon: <><path d="M12 19l7-7 3 3-7 7-3-3z" /><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" /></>},
              {key: 'secMkt', icon: <><path d="M3 11l18-8-8 18-2-8-8-2z" /><path d="M11 13l6-6" /></>},
              {key: 'secFin', icon: <><path d="M3 21h18" /><path d="M3 10h18" /><path d="M5 6l7-3 7 3v4H5V6z" /><path d="M6 10v11M10 10v11M14 10v11M18 10v11" /></>},
              {key: 'secHealth', icon: <><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></>},
              {key: 'secSales', icon: <><path d="M12 20V10M18 20V4M6 20v-4" /></>},
              {key: 'secEdu', icon: <><path d="M22 10L12 5 2 10l10 5 10-5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></>},
              {key: 'secOps', icon: <><circle cx="12" cy="12" r="3" /><path d="M12 1v4M12 19v4M4.2 4.2l2.9 2.9M16.9 16.9l2.9 2.9M1 12h4M19 12h4M4.2 19.8l2.9-2.9M16.9 7.1l2.9-2.9" /></>},
            ].map((s) => (
              <Link
                key={s.key}
                href="/jobs"
                className="depth-tile depth-tile--ink group flex flex-col gap-3 rounded-xl p-5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#ffd900] text-zinc-950 shadow-[var(--elev-1)]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {s.icon}
                  </svg>
                </span>
                <span className="text-sm font-bold text-zinc-950 transition group-hover:text-white">{t(`${s.key}Name`)}</span>
                <span className="mt-auto flex items-center gap-1 text-xs font-semibold text-zinc-500 transition group-hover:text-[#ffd900]">
                  {t('secJobs')}
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Templates — cover shelf like popular CV builders */}
      <section id="templates" className="depth-section--paper scroll-mt-24">
        <div className="mx-auto max-w-6xl px-6 py-16 text-center">
          <h2 className="depth-heading mx-auto justify-center font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
            {t('carouselTitle')}
          </h2>
          <div className="mt-8">
            <TemplateCarousel
              templates={CV_TEMPLATES}
              names={[t('tplClassic'), t('tplModern'), t('tplMinimal'), t('tplSerif'), t('tplOnyx')]}
              atsLabel={t('atsTag')}
              useLabel={t('useTemplate')}
              prevLabel={t('carouselPrev')}
              nextLabel={t('carouselNext')}
            />
          </div>
          <Link
            href="/templates"
            className="depth-cta--ghost mt-8 inline-flex items-center gap-2 rounded px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-zinc-950"
          >
            {t('browseAllTemplates')}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* Word cover shelf teaser */}
      <section id="word-library" className="scroll-mt-24 border-b border-[var(--panel-rule)] bg-[var(--panel)]">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="depth-heading font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
                {t('wordShelfTitle')}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-600">{t('wordShelfSub')}</p>
            </div>
            <Link
              href="/templates"
              className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-950 underline underline-offset-4"
            >
              {t('wordShelfCta')}
            </Link>
          </div>
          <div className="cv-cover-shelf mt-10">
            {WORD_LIBRARY.items.slice(0, 10).map((item) => (
              <WordCoverCard
                key={item.id}
                title={item.name}
                meta={`${item.level} · ${item.industry}`}
                accentHex={item.accentHex}
                layout={item.layout}
                downloadHref={item.file}
                editorHref={`/app/cv/new?template=${item.engineTemplate}`}
                downloadLabel={t('wordShelfDl')}
                editorLabel={t('useTemplate')}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Features — deep dark band */}
      <section id="features" className="depth-band-dark scroll-mt-24">
        <div className="mx-auto max-w-6xl px-6 pb-24 pt-20">
          <h2 className="depth-heading depth-heading--light max-w-3xl font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            {t('featuresTitleA')}{' '}
            <span className="inline-block -rotate-1 rounded bg-[#ffd900] px-3 py-0.5 text-zinc-950">
              {t('featuresTitleB')}
            </span>
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-8 text-zinc-400">{t('featuresSub')}</p>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({key}, i) => (
              <div
                key={key}
                className="depth-band-panel group/feat relative rounded-2xl p-6 transition duration-200 hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffd900] text-zinc-950 shadow-md transition-transform duration-200 group-hover/feat:scale-110">
                    <FeatureIcon name={key} />
                  </span>
                  <span className="rounded-full border border-white/15 px-2.5 py-1 font-ui text-[10px] font-bold tracking-wider text-white/40 transition-colors duration-200 group-hover/feat:border-[#ffd900]/40 group-hover/feat:text-[#ffd900]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-white">
                  {t(`${key}.title`)}
                </h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">{t(`${key}.desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Jobs — black band */}
      <section id="jobs" className="depth-band-dark scroll-mt-24">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="grid items-start gap-14 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <h2 className="depth-heading depth-heading--light font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Jobs<span className="text-[#ffd900]">.</span>
              </h2>
              <p className="mt-4 max-w-md text-lg leading-8 text-zinc-400">{t('jobsSub')}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/app/post-job"
                  className="depth-cta inline-flex rounded px-6 py-3 text-xs font-ui font-bold uppercase tracking-[0.12em] text-zinc-950"
                >
                  {t('jobsCtaEmployer')}
                </Link>
                <Link
                  href="/jobs"
                  className="link-wave-light px-1 py-3 text-xs font-ui font-bold uppercase tracking-[0.12em] text-zinc-100 transition-colors hover:text-white"
                >
                  {t('jobsCtaBrowse')}
                </Link>
              </div>
            </div>
            <ul className="depth-band-panel divide-y divide-white/10 overflow-hidden rounded-xl">
              {sampleJobs.map(({key, tag}) => (
                <li key={key}>
                <Link
                  href="/jobs"
                  className="group/job flex items-center gap-4 px-5 py-4 transition-colors hover:bg-white/[0.07]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-white/10 bg-white/[0.06] font-display text-base italic text-zinc-200">
                    {t(`${key}.company`)[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-zinc-100">
                      {t(`${key}.title`)}
                    </div>
                    <div className="text-xs text-zinc-500">
                      {t(`${key}.company`)} · {t(`${key}.location`)}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-medium text-zinc-400">
                    {tag}
                  </span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                    className="shrink-0 -translate-x-1 text-[#ffd900] opacity-0 transition group-hover/job:translate-x-0 group-hover/job:opacity-100"
                  >
                    <path d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works — depth panels */}
      <section id="how" className="scroll-mt-24 border-y border-[var(--panel-rule)] bg-[var(--panel)]">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="depth-heading font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
            {t('howTitle')}
          </h2>
          <p className="mt-3 max-w-xl text-base leading-7 text-zinc-600">{t('howSub')}</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {(['how1', 'how2', 'how3'] as const).map((key, i) => (
              <div key={key} className="depth-panel rounded-xl">
                <div className="depth-panel-head">
                  <h3 className="depth-heading text-base font-semibold text-zinc-950">
                    {String(i + 1).padStart(2, '0')} · {t(`${key}Title`)}
                  </h3>
                </div>
                <p className="text-sm leading-6 text-zinc-600">{t(`${key}Body`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 bg-white">
        <div className="mx-auto max-w-3xl px-6 py-20">
          <div className="depth-faq-head rounded-t-lg py-4">
            <h2 className="depth-heading font-display text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
              {t('faqTitle')}
            </h2>
          </div>
          <div className="depth-faq-list rounded-b-lg">
            {(['faq1', 'faq2', 'faq3', 'faq4'] as const).map((key) => (
              <details key={key}>
                <summary>{t(`${key}Q`)}</summary>
                <div>{t(`${key}A`)}</div>
              </details>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-zinc-500">
            <Link href="/faq" className="font-semibold text-zinc-950 underline underline-offset-4">
              {t('faqMore')}
            </Link>
          </p>
        </div>
      </section>

      {/* Tools strip */}
      <section id="tools" className="scroll-mt-24 border-y border-zinc-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="depth-heading font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
            {t('toolsTitle')}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-600">{t('toolsSub')}</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {href: '/app/cv/new', title: t('toolCv'), desc: t('toolCvDesc')},
              {href: '/app/ats-check', title: t('toolAts'), desc: t('toolAtsDesc')},
              {href: '/app/cover-letter', title: t('toolCl'), desc: t('toolClDesc')},
              {href: '/templates', title: t('toolWord'), desc: t('toolWordDesc')},
            ].map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="depth-tile rounded-xl p-5 transition hover:border-zinc-950"
              >
                <h3 className="text-sm font-bold text-zinc-950">{tool.title}</h3>
                <p className="mt-2 text-xs leading-5 text-zinc-500">{tool.desc}</p>
                <span className="mt-4 inline-flex text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-950">
                  {t('toolOpen')} →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section id="stories" className="scroll-mt-24 bg-zinc-950 depth-band-dark">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="depth-heading depth-heading--light font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {t('storiesTitle')}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400">{t('storiesSub')}</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {(['story1', 'story2', 'story3'] as const).map((key) => (
              <blockquote key={key} className="rounded-xl border border-white/10 bg-white/[0.04] p-6">
                <p className="text-sm leading-6 text-zinc-200">&ldquo;{t(`${key}Quote`)}&rdquo;</p>
                <footer className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-[#ffd900]">
                  {t(`${key}Name`)}
                  <span className="mt-1 block font-medium normal-case tracking-normal text-zinc-500">
                    {t(`${key}Role`)}
                  </span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="depth-section--paper scroll-mt-24">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <h2 className="depth-heading font-display text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
            {t('pricingTitle')}
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-8 text-zinc-600">{t('pricingSub')}</p>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`depth-card relative flex flex-col rounded-xl p-7 transition duration-200 ${
                  plan.featured
                    ? 'depth-metric--accent lg:-translate-y-2 ring-2 ring-zinc-950'
                    : 'hover:-translate-y-1'
                }`}
              >
                {plan.badge && (
                  <span className="absolute right-5 top-5 rounded-full border border-zinc-950 bg-[#ffd900] px-2.5 py-0.5 text-[11px] font-ui font-semibold uppercase tracking-wide text-zinc-950">
                    {plan.badge}
                  </span>
                )}
                <h3 className="text-sm font-ui font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  {plan.name}
                </h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-mono text-4xl font-semibold tracking-tight tabular-nums text-zinc-900">
                    {plan.price}
                  </span>
                  <span className="text-zinc-500">{plan.period}</span>
                </div>
                <p className="mt-2 text-sm text-zinc-500">{plan.desc}</p>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-zinc-700">
                      <RedCheck />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className={`mt-8 flex h-11 items-center justify-center rounded text-xs font-ui font-bold uppercase tracking-[0.12em] ${
                    plan.featured ? 'depth-cta depth-cta--ink' : 'depth-cta--ghost'
                  }`}
                >
                  {t('planCta')}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 py-24">
        <div className="depth-card depth-card--float relative mx-auto max-w-6xl overflow-hidden rounded-xl bg-zinc-950 px-8 py-20 text-center ring-1 ring-zinc-950">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
            {['5%', '30%', '62%', '86%'].map((x, i) => (
              <span
                key={x}
                className="absolute font-bold text-[#ffd900]"
                style={{left: x, top: `${12 + i * 22}%`, fontSize: 56, opacity: 0.07}}
              >
                »
              </span>
            ))}
          </div>
          <h2 className="relative mx-auto max-w-2xl font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            {t('ctaTitle')}
          </h2>
          <p className="relative mx-auto mt-5 max-w-md text-lg leading-8 text-zinc-400">{t('ctaSub')}</p>
          <Link
            href="/signup"
            className="depth-cta relative mt-9 inline-flex items-center rounded px-9 py-4 text-xs font-ui font-bold uppercase tracking-[0.12em] text-zinc-950"
          >
            {t('ctaButton')}
          </Link>
        </div>
      </section>

      <ScrollFloat labelTop={t('scrollTop')} labelBottom={t('scrollBottom')} />
      <Footer />
    </div>
  );
}
