'use client';

import {useEffect, useState} from 'react';
import CvCoverCard from './CvCoverCard';
import type {CvTemplate} from '@/lib/cv';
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

  useEffect(() => {
    initParse();
    fetchTemplateUsage().then(setUsage).catch(() => {});
  }, []);

  const filtered = items.filter(
    (i) => !q.trim() || `${i.name} ${i.desc}`.toLowerCase().includes(q.trim().toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffd900] text-zinc-950 shadow-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 4 8 8-8 8M14 4l8 8-8 8" />
            </svg>
          </span>
          <span className="text-sm font-bold tracking-tight text-white">
            Tumbli <span className="font-normal text-white/40">/ covers</span>
          </span>
        </div>
        <label className="flex w-full max-w-xs items-center gap-2 rounded-full border-2 border-white/20 bg-white/10 px-4 py-2 transition focus-within:border-[#ffd900] sm:w-72">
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
      </div>

      <p className="mt-4 text-xs font-medium text-white/40">{labels.results.replace('{n}', String(filtered.length))}</p>

      <div className="cv-cover-shelf mt-8 !grid-cols-2 sm:!grid-cols-3 lg:!grid-cols-4 xl:!grid-cols-5">
        {filtered.map((item) => (
          <div key={item.id} className="rounded-sm bg-white/5 p-2 ring-1 ring-white/10">
            <CvCoverCard
              id={item.id}
              name={item.name}
              subtitle={item.desc}
              href={`/app/cv/new?template=${item.id}`}
              useLabel={labels.use}
              badge={`ATS · ${labels.prefilled}`}
              users={labels.usersChose.replace('{n}', String(usage.get(item.id) ?? item.users))}
            />
            {item.docx ? (
              <a
                href={item.docx}
                download
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded border border-white/15 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white/70 transition hover:border-[#ffd900] hover:text-[#ffd900]"
              >
                {labels.wordDl}
              </a>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
