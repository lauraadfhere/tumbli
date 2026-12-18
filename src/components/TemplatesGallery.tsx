'use client';

import {useEffect, useRef, useState} from 'react';
import {Link} from '@/i18n/navigation';
import CvDocument from './CvDocument';
import DocxThumb from './DocxThumb';
import {starterCvData, type CvTemplate} from '@/lib/cv';
import {initParse} from '@/lib/parse';
import {fetchTemplateUsage} from '@/lib/templates';

export type GalleryItem = {
  id: CvTemplate;
  name: string;
  desc: string;
  users: string;
  docx?: string;
};

export default function TemplatesGallery({
  items,
  labels,
}: {
  items: GalleryItem[];
  labels: {search: string; use: string; wordDl: string; prefilled: string; results: string; usersChose: string};
}) {
  const [q, setQ] = useState('');
  const [usage, setUsage] = useState<Map<string, number>>(new Map());
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initParse();
    fetchTemplateUsage().then(setUsage).catch(() => {});
  }, []);
  const filtered = items.filter(
    (i) => !q.trim() || `${i.name} ${i.desc}`.toLowerCase().includes(q.trim().toLowerCase())
  );

  function scroll(dir: -1 | 1) {
    railRef.current?.scrollBy({left: dir * 340, behavior: 'smooth'});
  }

  return (
    <div>
      {/* brand + search + arrows bar */}
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffd900] text-zinc-950 shadow-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 4 8 8-8 8M14 4l8 8-8 8" />
            </svg>
          </span>
          <span className="text-sm font-bold tracking-tight text-white">Risette <span className="font-normal text-white/40">/ templates</span></span>
        </div>
        <div className="flex items-center gap-2.5">
          <label className="flex w-full max-w-xs items-center gap-2 rounded-full border-2 border-white/20 bg-white/10 px-4 py-2 transition focus-within:border-[#ffd900] sm:w-64">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" className="shrink-0 text-white/50">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={labels.search}
              className="w-full bg-transparent text-sm font-medium text-white placeholder-white/40 outline-none"
            />
          </label>
          {([[-1, '‹'], [1, '›']] as const).map(([dir, glyph]) => (
            <button
              key={dir}
              onClick={() => scroll(dir)}
              aria-label={dir === -1 ? 'Previous' : 'Next'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 text-lg text-white/80 transition hover:border-[#ffd900] hover:text-[#ffd900]"
            >
              {glyph}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-xs font-medium text-white/40">{labels.results.replace('{n}', String(filtered.length))}</p>

      {/* carousel rail — name + users above real first-page previews */}
      <div ref={railRef} className="mt-6 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {filtered.map((item) => (
          <div key={item.id} className="group w-[300px] shrink-0 snap-center">
            <div className="text-center">
              <h3 className="text-base font-semibold tracking-tight text-white">{item.name}</h3>
              <p className="mt-0.5 text-xs text-white/50">
                {labels.usersChose.replace('{n}', String(usage.get(item.id) ?? item.users))}
              </p>
            </div>
            <div className="relative mt-3 h-[430px] overflow-hidden rounded-xl bg-white shadow-[0_24px_60px_-24px_rgba(0,0,0,0.6)] ring-1 ring-white/10 transition group-hover:ring-2 group-hover:ring-[#ffd900]">
              {/* real .docx reference when available, else the live CvDocument */}
              {item.docx ? (
                <div className="pointer-events-none h-full overflow-hidden">
                  <DocxThumb src={item.docx} zoom={0.38} />
                </div>
              ) : (
                <div className="w-[640px] origin-top-left" style={{zoom: 0.45}}>
                  <CvDocument data={starterCvData(item.id)} variant={item.id} className="rounded-none border-0 shadow-none" />
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/95 to-transparent" />
              {/* hover overlay actions */}
              <div className="absolute inset-0 z-10 flex items-end justify-center gap-2 bg-zinc-950/0 p-5 opacity-0 backdrop-blur-0 transition group-hover:bg-zinc-950/45 group-hover:opacity-100">
                <Link
                  href={`/app/cv/new?template=${item.id}`}
                  className="rounded-full bg-[#ffd900] px-7 py-2.5 text-sm font-bold text-zinc-950 shadow-lg transition hover:bg-white"
                >
                  {labels.use}
                </Link>
                {item.docx && (
                  <a
                    href={item.docx}
                    download
                    title={labels.wordDl}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-zinc-800 shadow-lg transition hover:bg-[#ffd900]"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 21h16" />
                    </svg>
                  </a>
                )}
              </div>
              <span className="absolute left-3 top-3 rounded-full bg-zinc-950/85 px-2.5 py-1 font-ui text-[9px] font-bold uppercase tracking-wider text-[#ffd900] backdrop-blur">
                ATS · {labels.prefilled}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
