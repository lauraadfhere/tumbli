'use client';

import {useEffect, useState} from 'react';

function Chevron({up}: {up?: boolean}) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={up ? '' : 'rotate-180'}
    >
      <path d="m18 15-6-6-6 6" />
    </svg>
  );
}

export default function ScrollFloat({
  labelTop,
  labelBottom,
}: {
  labelTop: string;
  labelBottom: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      className={`fixed bottom-6 right-6 z-40 flex flex-col gap-2 transition-all duration-300 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      <button
        type="button"
        aria-label={labelTop}
        onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#027564] text-white shadow-lg shadow-zinc-900/20 transition-colors hover:bg-[#015c4f]"
      >
        <Chevron up />
      </button>
      <button
        type="button"
        aria-label={labelBottom}
        onClick={() =>
          window.scrollTo({top: document.documentElement.scrollHeight, behavior: 'smooth'})
        }
        className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-[#027564] shadow-lg shadow-zinc-900/10 transition-colors hover:border-[#027564]"
      >
        <Chevron />
      </button>
    </div>
  );
}
