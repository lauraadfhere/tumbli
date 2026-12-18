'use client';

import {useEffect, useRef, useState} from 'react';

/**
 * Renders a real .docx file (from /public) as a scaled thumbnail
 * using docx-preview — the thumbnail always matches the actual
 * Word reference template.
 */
export default function DocxThumb({src, zoom = 0.42}: {src: string; zoom?: number}) {
  const host = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const res = await fetch(src);
        if (!res.ok) throw new Error('fetch');
        const buf = await res.arrayBuffer();
        const {renderAsync} = await import('docx-preview');
        if (dead || !host.current) return;
        host.current.innerHTML = '';
        await renderAsync(buf, host.current, undefined, {
          className: 'docx-thumb',
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          breakPages: false,
        });
      } catch {
        if (!dead) setErr(true);
      }
    })();
    return () => {
      dead = true;
    };
  }, [src]);

  if (err) {
    return (
      <div className="flex h-full items-center justify-center bg-zinc-100 text-xs text-zinc-400">
        .docx
      </div>
    );
  }
  return (
    <div className="w-[794px] origin-top-left bg-white" style={{zoom}}>
      <div ref={host} className="[&_.docx-wrapper]:!bg-white [&_.docx-wrapper]:!p-0" />
    </div>
  );
}
