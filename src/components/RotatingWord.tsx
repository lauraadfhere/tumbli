'use client';

import {useEffect, useState} from 'react';

export default function RotatingWord({
  words,
  interval = 2300,
  className,
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  return (
    <span className={`word-rotator ${className ?? ''}`} aria-live="polite">
      <span key={index}>
        <span className="word-splash" aria-hidden="true">
          <svg viewBox="0 0 120 46" preserveAspectRatio="none" fill="currentColor">
            <path d="M60 3c14-3 34 0 43 8 8 7 15 12 13 20s-8 10-18 11c-9 1-18 8-30 8s-26-2-34-7C26 39 12 38 8 30 4 23 10 15 20 11 30 7 46 6 60 3Z" />
            <circle cx="13" cy="9" r="3" />
            <circle cx="109" cy="38" r="2.5" />
            <circle cx="112" cy="7" r="2" />
          </svg>
        </span>
        <span className="word-text">{words[index]}</span>
      </span>
    </span>
  );
}
