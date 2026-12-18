'use client';

import {useRef} from 'react';
import {Link} from '@/i18n/navigation';
import TemplateThumb from './TemplateThumb';
import type {CvTemplate} from '@/lib/cv';

export default function TemplateCarousel({
  templates,
  names,
  atsLabel,
  useLabel,
  prevLabel,
  nextLabel,
}: {
  templates: readonly CvTemplate[];
  names: string[];
  atsLabel: string;
  useLabel: string;
  prevLabel: string;
  nextLabel: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const center = (templates.length - 1) / 2;

  function scroll(dir: 1 | -1) {
    track.current?.scrollBy({left: dir * 300, behavior: 'smooth'});
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={prevLabel}
        onClick={() => scroll(-1)}
        className="absolute -start-1 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-zinc-700 shadow-lg ring-1 ring-zinc-200 transition hover:text-[#027564] md:flex"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:rotate-180">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>
      <button
        type="button"
        aria-label={nextLabel}
        onClick={() => scroll(1)}
        className="absolute -end-1 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-zinc-700 shadow-lg ring-1 ring-zinc-200 transition hover:text-[#027564] md:flex"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:rotate-180">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>

      <div ref={track} className="overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="mx-auto flex w-max items-end gap-7 px-10 pt-6">
          {templates.map((template, i) => {
            const tilt = (i - center) * 1.6;
            return (
              <Link
                key={template}
                href="/app/cv/new"
                className="group w-56 shrink-0 snap-center"
                style={{transform: `rotate(${tilt}deg)`}}
              >
                <div className="relative overflow-hidden rounded border border-zinc-200 bg-white p-3 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.18)] transition duration-300 group-hover:-translate-y-2 group-hover:rotate-0 group-hover:shadow-[0_26px_50px_-14px_rgba(0,0,0,0.28)]">
                  <div className="rounded border border-zinc-100">
                    <TemplateThumb variant={template} />
                  </div>
                  <span className="absolute inset-x-3 bottom-3 translate-y-2 rounded bg-[#027564] py-2 text-center text-[11px] font-ui font-semibold uppercase tracking-[0.12em] text-white opacity-0 shadow-lg transition duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                    {useLabel}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <h3 className="text-sm font-semibold text-zinc-900 transition-colors group-hover:text-[#027564]">
                    {names[i]}
                  </h3>
                  <span className="rounded-full border border-zinc-300 bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-500">
                    {atsLabel}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
