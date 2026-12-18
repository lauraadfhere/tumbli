import {Link} from '@/i18n/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function SitePageShell({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="site-shell flex min-h-screen flex-col">
      <Navbar lightHero />
      <main className="flex-1 pt-16">
        <section className="depth-section--yellow border-b border-[var(--panel-rule)]">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <p className="text-[11px] font-ui font-bold uppercase tracking-[0.2em] text-zinc-700">
              <Link href="/" className="hover:underline">
                Tumbli
              </Link>
              <span className="mx-2 text-zinc-400">/</span>
              <span>{title}</span>
            </p>
            <h1 className="depth-heading mt-3 font-display text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">
              {title}
            </h1>
            {sub ? <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-zinc-800">{sub}</p> : null}
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-6 py-12">
          <div className="depth-card depth-prose rounded-xl p-6 sm:p-10">{children}</div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
