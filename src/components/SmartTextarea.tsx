'use client';

import {useRef, useState} from 'react';

const VERBS = [
  'Led', 'Built', 'Launched', 'Improved', 'Designed', 'Managed', 'Reduced',
  'Increased', 'Delivered', 'Created', 'Automated', 'Negotiated', 'Coordinated', 'Mentored',
];

const ICON = 'h-4 w-4';
const paths = {
  bullet: (
    <>
      <circle cx="4" cy="6" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="4" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="4" cy="18" r="1.4" fill="currentColor" stroke="none" />
      <path d="M8.5 6H20M8.5 12H20M8.5 18H20" />
    </>
  ),
  ordered: (
    <>
      <path d="M4 5h2v6M4 11h3" strokeWidth="1.6" />
      <path d="M8.5 6H20M8.5 12H20M8.5 18H20M4 15.5h2.2c.6 0 1 .4 1 1s-.4 1-1 1c-.6 0-1 .4-1 1s.4 1 1 1h.8" strokeWidth="1.5" />
    </>
  ),
  dash: <path d="M4 12h16" />,
  metric: (
    <>
      <path d="M19 5 5 19" />
      <circle cx="7.5" cy="7.5" r="2.4" fill="none" />
      <circle cx="16.5" cy="16.5" r="2.4" fill="none" />
    </>
  ),
  arrow: <path d="M4 12h15m0 0-6-6m6 6-6 6" />,
  verbs: (
    <>
      <path d="M4 20 10.5 4h1L18 20" />
      <path d="M6.5 14h9" />
    </>
  ),
};

function Icon({d}: {d: keyof typeof paths}) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={ICON} aria-hidden="true">
      {paths[d]}
    </svg>
  );
}

export default function SmartTextarea({
  value,
  onChange,
  placeholder,
  minH = 'min-h-16',
  aiCards,
  labels,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  minH?: string;
  aiCards?: {title: string; insert: string}[];
  labels: {bullet: string; dash: string; metric: string; verbs: string; ai: string};
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [verbsOpen, setVerbsOpen] = useState(false);

  function insert(snippet: string) {
    const el = ref.current;
    if (!el) {
      onChange(value + snippet);
      return;
    }
    const s = el.selectionStart ?? value.length;
    const e = el.selectionEnd ?? value.length;
    onChange(value.slice(0, s) + snippet + value.slice(e));
    requestAnimationFrame(() => {
      el.focus();
      const pos = s + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  }

  const toolBtn =
    'flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-950';
  const divider = <span className="mx-1 h-4 w-px bg-zinc-300" aria-hidden="true" />;

  return (
    <div>
      {/* Stack Overflow-style icon toolbar */}
      <div className="flex items-center gap-0.5 rounded-t-md border-2 border-b border-zinc-900/85 bg-zinc-50 px-2 py-1">
        <button type="button" title={labels.bullet} onClick={() => insert('• ')} className={toolBtn}>
          <Icon d="bullet" />
        </button>
        <button type="button" title={labels.bullet} onClick={() => insert('1. ')} className={toolBtn}>
          <Icon d="ordered" />
        </button>
        {divider}
        <button type="button" title={labels.dash} onClick={() => insert(' — ')} className={toolBtn}>
          <Icon d="dash" />
        </button>
        <button type="button" title={labels.metric} onClick={() => insert(' [X%]')} className={toolBtn}>
          <Icon d="metric" />
        </button>
        <button type="button" title={labels.verbs} onClick={() => insert(' → ')} className={toolBtn}>
          <Icon d="arrow" />
        </button>
        {divider}
        <div className="relative">
          <button
            type="button"
            title={labels.verbs}
            onClick={() => setVerbsOpen((o) => !o)}
            className={`${toolBtn} ${verbsOpen ? 'bg-zinc-200 text-zinc-950' : ''}`}
          >
            <Icon d="verbs" />
          </button>
          {verbsOpen && (
            <>
              <button type="button" aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-10 cursor-default" onClick={() => setVerbsOpen(false)} />
              <div className="absolute start-0 top-full z-20 mt-1 grid w-52 grid-cols-2 gap-0.5 rounded-md border border-zinc-200 bg-white p-1.5 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.2)]">
                {VERBS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      insert(v + ' ');
                      setVerbsOpen(false);
                    }}
                    className="rounded px-2 py-1 text-start text-[11px] font-medium text-zinc-700 transition hover:bg-zinc-950 hover:text-[#ffd900]"
                  >
                    {v}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <textarea
        ref={ref}
        className={`w-full rounded-b-md border-2 border-t-0 border-zinc-900/85 bg-white px-4 py-3 text-sm font-medium text-zinc-900 placeholder-zinc-400 outline-none transition focus:border-[#027564] focus:ring-4 focus:ring-[#027564]/15 ${minH} resize-y`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {/* AI autocomplete cards — click inserts at the cursor */}
      {aiCards && aiCards.length > 0 && (
        <div className="mt-2">
          <p className="mb-1.5 flex items-center gap-1 font-ui text-[10px] font-bold uppercase tracking-[0.12em] text-violet-600">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="m12 3 1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3Z" />
            </svg>
            {labels.ai}
          </p>
          <div className="space-y-1.5">
            {aiCards.map((c) => (
              <button
                key={c.insert}
                type="button"
                onClick={() => insert(c.insert)}
                className="block w-full rounded-md border border-violet-200 bg-gradient-to-r from-violet-50 to-indigo-50/60 px-3 py-2 text-start text-[11px] leading-4.5 text-zinc-700 transition hover:border-violet-400 hover:from-violet-100 hover:to-indigo-100/70"
              >
                <span className="me-1.5 inline-block text-violet-500">✦</span>
                {c.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
