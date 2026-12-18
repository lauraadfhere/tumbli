'use client';

import {useEffect, useState} from 'react';
import type Parse from '@/lib/parse';
import {listVersions} from '@/lib/versions';
import Spinner from './Spinner';

/** Version list for a CVVersion/CLVersion parent — restores or exports a snapshot. */
export default function VersionHistory({
  className,
  parent,
  parentField,
  onRestore,
  onExport,
  labels,
}: {
  className: 'CVVersion' | 'CLVersion';
  parent: Parse.Object;
  parentField: 'cv' | 'coverLetter';
  onRestore: (data: unknown, version: number) => void;
  onExport: (data: unknown, version: number) => void;
  labels: {empty: string; restore: string; exportV: string; restored: string};
}) {
  const [rows, setRows] = useState<Parse.Object[] | null>(null);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    let live = true;
    listVersions(className, parent, parentField).then((r) => live && setRows(r));
    return () => {
      live = false;
    };
  }, [className, parent, parentField]);

  if (rows === null) {
    return (
      <div className="flex w-56 items-center justify-center py-6">
        <Spinner className="h-5 w-5 text-zinc-400" />
      </div>
    );
  }
  if (rows.length === 0) {
    return <p className="w-56 px-3 py-3 text-xs text-zinc-400">{labels.empty}</p>;
  }

  return (
    <div className="max-h-72 w-64 overflow-y-auto">
      {rows.map((r) => {
        const v = (r.get('version') as number) ?? 0;
        return (
          <div key={r.id} className="flex items-center gap-2 border-b border-zinc-100 px-3 py-2 last:border-0">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-zinc-800">v{v}</p>
              <p className="text-[10px] text-zinc-400">
                {r.createdAt?.toLocaleString?.(undefined, {month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'})}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onRestore(r.get('data'), v);
                setRestored(true);
              }}
              className="rounded-full bg-zinc-950 px-2.5 py-1 text-[10px] font-bold text-[#ffd900] transition hover:bg-[#027564] hover:text-white"
            >
              {labels.restore}
            </button>
            <button
              type="button"
              title={labels.exportV}
              onClick={() => onExport(r.get('data'), v)}
              className="flex h-6 w-6 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition hover:border-zinc-950 hover:text-zinc-950"
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 21h16" />
              </svg>
            </button>
          </div>
        );
      })}
      {restored && <p className="px-3 py-1.5 text-[10px] font-semibold text-[#027564]">✓ {labels.restored}</p>}
    </div>
  );
}
