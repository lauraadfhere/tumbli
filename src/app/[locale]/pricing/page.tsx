import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

function RedCheck() {
  return (
    <svg
      width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#027564"
      strokeWidth="2.5" aria-hidden="true" className="mt-[3px] shrink-0"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export default async function PricingPage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Pricing');
  const tl = await getTranslations('Landing');

  const plans = [
    {
      name: tl('planFreeName'), price: tl('planFreePrice'), period: '',
      desc: tl('planFreeDesc'),
      features: [tl('planFree1'), tl('planFree2'), tl('planFree3'), tl('planFree4')],
      featured: false, badge: null,
    },
    {
      name: tl('planProName'), price: tl('planProPrice'), period: tl('planProPeriod'),
      desc: tl('planProDesc'),
      features: [tl('planPro1'), tl('planPro2'), tl('planPro3'), tl('planPro4'), tl('planPro5')],
      featured: true, badge: tl('planProBadge'),
    },
    {
      name: tl('planJobName'), price: tl('planJobPrice'), period: tl('planJobPeriod'),
      desc: tl('planJobDesc'),
      features: [tl('planJob1'), tl('planJob2'), tl('planJob3'), tl('planJob4')],
      featured: false, badge: null,
    },
  ];

  const faqs = [
    {q: t('faq1q'), a: t('faq1a')},
    {q: t('faq2q'), a: t('faq2a')},
    {q: t('faq3q'), a: t('faq3a')},
    {q: t('faq4q'), a: t('faq4a')},
    {q: t('faq5q'), a: t('faq5a')},
    {q: t('faq6q'), a: t('faq6a')},
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar lightHero />
      <main>
        {/* Full yellow hero + pricing tables — echoes the home hero */}
        <section className="bg-[#ffd900] pt-28">
        <div className="mx-auto max-w-6xl px-6 pb-24">
          <p className="text-[11px] font-ui font-semibold uppercase tracking-[0.22em] text-zinc-800">
            {tl('eyebrowPricing')}
          </p>
          <h1 className="mt-3 font-alt font-medium text-4xl tracking-tight text-zinc-950 sm:text-5xl">
            {t('pageTitle')}
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-8 text-zinc-800">{t('pageSub')}</p>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-2xl p-7 transition duration-200 ${
                  plan.featured
                    ? 'border-2 border-[#027564] bg-white shadow-[0_24px_60px_-16px_rgba(2,117,100,0.3)] lg:-translate-y-2'
                    : 'border border-zinc-200 bg-white hover:-translate-y-0.5 hover:shadow-lg hover:shadow-zinc-900/[0.06]'
                }`}
              >
                {plan.badge && (
                  <span className="absolute right-5 top-5 rounded-full bg-[#027564] px-2.5 py-0.5 text-[11px] font-ui font-semibold uppercase tracking-wide text-white">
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
                  className={`mt-8 flex h-11 items-center justify-center rounded-full text-xs font-ui font-bold uppercase tracking-[0.12em] transition-all duration-200 hover:-translate-y-px ${
                    plan.featured
                      ? 'bg-[#027564] text-white shadow-md shadow-[#027564]/25 hover:bg-[#015c4f] hover:shadow-lg'
                      : 'border border-zinc-900 text-zinc-900 hover:bg-zinc-900 hover:text-white'
                  }`}
                >
                  {tl('planCta')}
                </Link>
              </div>
            ))}
          </div>

        </div>
        </section>

        {/* FAQ — strong grey section */}
        <section className="bg-zinc-200 py-20">
          <div className="mx-auto max-w-3xl px-6">
            <p className="text-[11px] font-ui font-semibold uppercase tracking-[0.22em] text-zinc-500">
              {tl('eyebrowPricing')}
            </p>
            <h2 className="mt-3 font-alt font-medium text-3xl tracking-tight text-zinc-950 sm:text-4xl">
              {t('faqTitle')}
            </h2>
            <p className="mt-3 text-sm leading-6 text-zinc-600">{t('faqSub')}</p>

            <div className="mt-10 space-y-3">
              {faqs.map((f, i) => (
                <details
                  key={f.q}
                  className="group rounded-xl border-2 border-zinc-950/85 bg-white open:border-[#027564]"
                >
                  <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-zinc-950 font-mono text-[11px] font-bold text-[#ffd900]">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-semibold text-zinc-950">{f.q}</span>
                    <span className="ml-auto text-lg font-light leading-none text-zinc-400 transition-transform duration-200 group-open:rotate-45 group-open:text-[#027564]">
                      +
                    </span>
                  </summary>
                  <p className="px-5 pb-5 pl-[3.75rem] text-sm leading-6 text-zinc-600">{f.a}</p>
                </details>
              ))}
            </div>

            <div className="mt-10 flex items-center justify-between border-t-2 border-zinc-950/15 pt-6">
              <p className="text-sm font-semibold text-zinc-950">{t('faqContact')}</p>
              <a
                href="mailto:hello@risette.app"
                className="flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-[11px] font-ui font-bold uppercase tracking-[0.12em] text-[#ffd900] transition hover:bg-[#027564] hover:text-white"
              >
                {t('faqContactCta')} <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
