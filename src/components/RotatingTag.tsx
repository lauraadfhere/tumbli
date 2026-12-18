'use client';

import {useEffect, useState} from 'react';

export default function RotatingTag({
  items,
  interval = 2600,
}: {
  items: string[];
  interval?: number;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), interval);
    return () => clearInterval(id);
  }, [items.length, interval]);

  return (
    <span className="inline-flex -rotate-1 overflow-hidden rounded bg-zinc-950 px-3 py-0.5 align-middle text-[#ffd900]">
      <span key={index} className="hero-tag-in inline-block font-semibold">
        {items[index]}
      </span>
    </span>
  );
}
