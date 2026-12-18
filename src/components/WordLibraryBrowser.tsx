'use client';

import {useMemo, useState} from 'react';
import {WordCoverCard} from './CvCoverCard';
import {
  WORD_INDUSTRIES,
  WORD_LAYOUTS,
  WORD_LIBRARY,
} from '@/lib/word-library';

const PAGE_SIZE = 24;

const LEVELS = ['Junior', 'Mid', 'Senior', 'Lead', 'Executive'] as const;

export default function WordLibraryBrowser({
  labels,
}: {
  labels: {
    title: string;
    sub: string;
    search: string;
    layout: string;
    industry: string;
    level: string;
    all: string;
    download: string;
    useInEditor: string;
    showing: string;
    empty: string;
    prev: string;
    next: string;
  };
}) {
  const [q, setQ] = useState('');
  const [layout, setLayout] = useState('all');
  const [industry, setIndustry] = useState('all');
  const [level, setLevel] = useState('all');
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return WORD_LIBRARY.items.filter((item) => {
      if (layout !== 'all' && item.layout !== layout) return false;
      if (industry !== 'all' && item.industry !== industry) return false;
      if (level !== 'all' && item.level !== level) return false;
      if (!query) return true;
      return `${item.name} ${item.layout} ${item.industry} ${item.level} ${item.persona}`
        .toLowerCase()
        .includes(query);
    });
  }, [q, layout, industry, level]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const slice = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  function resetPage(next: () => void) {
    next();
    setPage(0);
  }

  return (
    <div>
      <div className="depth-panel">
        <div className="depth-panel-head">
          <h2 className="depth-heading font-semibold text-zinc-950">{labels.title}</h2>
        </div>
        <p className="mb-4 text-sm text-zinc-600">{labels.sub.replace('{n}', String(WORD_LIBRARY.count || filtered.length))}</p>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">
            {labels.search}
            <input
              value={q}
              onChange={(e) => resetPage(() => setQ(e.target.value))}
              className="rounded border border-[var(--panel-rule)] bg-white px-3 py-2.5 text-sm font-medium normal-case tracking-normal text-zinc-900 outline-none focus:border-zinc-950"
              placeholder={labels.search}
            />
          </label>
          <FilterSelect
            label={labels.layout}
            value={layout}
            onChange={(v) => resetPage(() => setLayout(v))}
            options={[labels.all, ...WORD_LAYOUTS]}
            allLabel={labels.all}
          />
          <FilterSelect
            label={labels.industry}
            value={industry}
            onChange={(v) => resetPage(() => setIndustry(v))}
            options={[labels.all, ...WORD_INDUSTRIES]}
            allLabel={labels.all}
          />
          <FilterSelect
            label={labels.level}
            value={level}
            onChange={(v) => resetPage(() => setLevel(v))}
            options={[labels.all, ...LEVELS]}
            allLabel={labels.all}
          />
        </div>
      </div>

      <p className="mt-5 text-xs font-medium text-zinc-500">
        {labels.showing
          .replace('{n}', String(filtered.length))
          .replace('{page}', String(safePage + 1))
          .replace('{pages}', String(pageCount))}
      </p>

      {slice.length === 0 ? (
        <p className="mt-8 text-center text-sm text-zinc-500">{labels.empty}</p>
      ) : (
        <div className="cv-cover-shelf mt-5">
          {slice.map((item) => (
            <WordCoverCard
              key={item.id}
              title={item.name}
              meta={`${item.persona} · ${item.id}`}
              accentHex={item.accentHex}
              layout={item.layout}
              downloadHref={item.file}
              editorHref={`/app/cv/new?template=${item.engineTemplate}`}
              downloadLabel={labels.download}
              editorLabel={labels.useInEditor}
            />
          ))}
        </div>
      )}

      {pageCount > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={safePage <= 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="rounded border-2 border-zinc-950 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] disabled:opacity-40"
          >
            {labels.prev}
          </button>
          <span className="font-mono text-sm tabular-nums text-zinc-600">
            {safePage + 1} / {pageCount}
          </span>
          <button
            type="button"
            disabled={safePage >= pageCount - 1}
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            className="rounded border-2 border-zinc-950 bg-zinc-950 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#ffd900] disabled:opacity-40"
          >
            {labels.next}
          </button>
        </div>
      )}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  allLabel: string;
}) {
  return (
    <label className="flex w-full flex-col gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500 lg:w-40">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded border border-[var(--panel-rule)] bg-white px-3 py-2.5 text-sm font-medium normal-case tracking-normal text-zinc-900 outline-none focus:border-zinc-950"
      >
        {options.map((opt) => {
          const val = opt === allLabel ? 'all' : opt;
          return (
            <option key={opt} value={val}>
              {opt}
            </option>
          );
        })}
      </select>
    </label>
  );
}
