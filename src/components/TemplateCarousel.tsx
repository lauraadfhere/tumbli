'use client';

import {useRef} from 'react';
import CvCoverCard from './CvCoverCard';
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

  function scroll(dir: 1 | -1) {
    track.current?.scrollBy({left: dir * 280, behavior: 'smooth'});
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={prevLabel}
        onClick={() => scroll(-1)}
        className="absolute -start-1 top-[38%] z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-zinc-700 shadow-lg ring-1 ring-zinc-200 transition hover:text-zinc-950 md:flex"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:rotate-180">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>
      <button
        type="button"
        aria-label={nextLabel}
        onClick={() => scroll(1)}
        className="absolute -end-1 top-[38%] z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-zinc-700 shadow-lg ring-1 ring-zinc-200 transition hover:text-zinc-950 md:flex"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:rotate-180">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>

      <div ref={track} className="overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="mx-auto flex w-max items-stretch gap-5 px-8 pt-2 sm:gap-6">
          {templates.map((template, i) => (
            <div key={template} className="w-[168px] shrink-0 snap-center sm:w-[196px]">
              <CvCoverCard
                id={template}
                name={names[i] ?? template}
                href={`/app/cv/new?template=${template}`}
                useLabel={useLabel}
                badge={atsLabel}
                featured={i === Math.floor(templates.length / 2)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
