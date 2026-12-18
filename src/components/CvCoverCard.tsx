'use client';

import {Link} from '@/i18n/navigation';
import TemplateThumb from './TemplateThumb';
import type {CvTemplate} from '@/lib/cv';

const COVER_ACCENT: Record<CvTemplate, string> = {
  classic: '#18181b',
  modern: '#0f766e',
  minimal: '#52525b',
  serif: '#7c2d12',
  onyx: '#18181b',
};

export default function CvCoverCard({
  id,
  name,
  subtitle,
  href,
  useLabel,
  badge,
  users,
  featured = false,
}: {
  id: CvTemplate;
  name: string;
  subtitle?: string;
  href: string;
  useLabel: string;
  badge?: string;
  users?: string;
  featured?: boolean;
}) {
  const accent = COVER_ACCENT[id] ?? '#18181b';

  return (
    <article className={`group flex h-full flex-col ${featured ? 'sm:-translate-y-1' : ''}`}>
      <Link href={href} className="flex flex-1 flex-col focus-visible:outline-none">
        <div className="cv-cover relative mb-3 bg-white transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[var(--shadow-float)]">
          {/* spine edge */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-0 z-10 w-[3px]"
            style={{
              background: `linear-gradient(180deg, ${accent} 0%, rgba(0,0,0,0.35) 100%)`,
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-2 start-[3px] z-10 w-px bg-black/10"
          />
          <div className="aspect-[2/3] w-full overflow-hidden bg-[#f7f6f2] p-3 sm:p-3.5">
            <div className="h-full overflow-hidden rounded-[2px] border border-zinc-200/80 bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
              <TemplateThumb variant={id} />
            </div>
          </div>
          {badge ? (
            <span className="absolute end-2.5 top-2.5 rounded bg-zinc-950/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#ffd900]">
              {badge}
            </span>
          ) : null}
          <span className="absolute inset-x-3 bottom-3 translate-y-2 rounded bg-[#ffd900] py-2 text-center text-[11px] font-ui font-bold uppercase tracking-[0.12em] text-zinc-950 opacity-0 shadow-lg transition duration-200 group-hover:translate-y-0 group-hover:opacity-100">
            {useLabel}
          </span>
        </div>
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-950 transition-colors group-hover:text-zinc-700">
          {name}
        </h3>
        {subtitle ? <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500">{subtitle}</p> : null}
        {users ? <p className="mt-1.5 text-[11px] font-medium text-zinc-400">{users}</p> : null}
      </Link>
    </article>
  );
}

/** Compact cover used for Word library / shelf grids (no live CvDocument). */
export function WordCoverCard({
  title,
  meta,
  accentHex,
  layout,
  downloadHref,
  editorHref,
  downloadLabel,
  editorLabel,
}: {
  title: string;
  meta: string;
  accentHex: string;
  layout: string;
  downloadHref: string;
  editorHref: string;
  downloadLabel: string;
  editorLabel: string;
}) {
  return (
    <article className="group flex h-full flex-col">
      <div className="cv-cover relative mb-3 bg-white transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[var(--shadow-float)]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-0 z-10 w-[3px]"
          style={{background: `linear-gradient(180deg, ${accentHex} 0%, #111 100%)`}}
        />
        <div className="aspect-[2/3] w-full overflow-hidden">
          <div
            className="flex h-full flex-col justify-between p-4 text-white"
            style={{
              background: `linear-gradient(160deg, ${accentHex} 0%, #121212 72%)`,
            }}
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/65">{layout}</p>
              <p className="mt-3 font-display text-lg font-semibold leading-snug tracking-tight">{title}</p>
            </div>
            <div className="space-y-2">
              {[88, 72, 80, 64, 76].map((w, i) => (
                <div
                  key={i}
                  className="h-1 rounded-full bg-white/25"
                  style={{width: `${w}%`, opacity: 0.35 + i * 0.08}}
                />
              ))}
              <p className="pt-2 text-[10px] font-medium uppercase tracking-[0.12em] text-[#ffd900]/90">
                Tumbli · Word
              </p>
            </div>
          </div>
        </div>
      </div>
      <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-950">{title}</h3>
      <p className="mt-1 text-xs text-zinc-500">{meta}</p>
      <div className="mt-3 flex gap-2">
        <a
          href={downloadHref}
          download
          className="inline-flex flex-1 items-center justify-center rounded bg-zinc-950 px-2.5 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#ffd900]"
        >
          {downloadLabel}
        </a>
        <Link
          href={editorHref}
          className="inline-flex flex-1 items-center justify-center rounded border border-zinc-950 px-2.5 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-zinc-950"
        >
          {editorLabel}
        </Link>
      </div>
    </article>
  );
}
