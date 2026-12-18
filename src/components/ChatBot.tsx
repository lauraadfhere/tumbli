'use client';

import {useEffect, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';

interface Msg {
  role: 'user' | 'bot';
  text: string;
}

export default function ChatBot() {
  const t = useTranslations('Chat');
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  function toggleOpen() {
    setOpen((o) => {
      if (!o && msgs.length === 0) setMsgs([{role: 'bot', text: t('welcome')}]);
      return !o;
    });
  }

  useEffect(() => {
    bodyRef.current?.scrollTo({top: bodyRef.current.scrollHeight, behavior: 'smooth'});
  }, [msgs, typing]);

  function reply(text: string) {
    const q = text.toLowerCase();
    if (/cv|resume|ats|template|lebenslauf|curr[ií]cul/.test(q)) return t('replyCv');
    if (/job|apply|emploi|empleo|stelle|وظيف|arbeit/.test(q)) return t('replyJob');
    if (/price|pricing|plan|prix|precio|preis|cost|سعر|ثمن/.test(q)) return t('replyPrice');
    return t('replyFallback');
  }

  function send() {
    const text = draft.trim();
    if (!text || typing) return;
    setDraft('');
    setMsgs((m) => [...m, {role: 'user', text}]);
    setTyping(true);
    setTimeout(() => {
      setMsgs((m) => [...m, {role: 'bot', text: reply(text)}]);
      setTyping(false);
    }, 650);
  }

  return (
    <div className="fixed bottom-5 left-5 z-[70]">
      {open && (
        <div className="mb-3 flex h-[26rem] w-80 flex-col overflow-hidden border-2 border-[#ffd900] bg-zinc-950 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.55)]">
          {/* header */}
          <div className="flex items-center gap-3 border-b border-zinc-800 px-4 py-3">
            <span className="relative flex h-8 w-8 items-center justify-center bg-[#ffd900]">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#09090b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-zinc-950 bg-emerald-400" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-ui text-xs font-bold uppercase tracking-[0.1em] text-white">{t('title')}</p>
              <p className="text-[10px] text-zinc-400">{t('sub')}</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="text-zinc-500 transition hover:text-white"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* messages */}
          <div ref={bodyRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 text-[13px] leading-5 ${
                    m.role === 'user'
                      ? 'bg-[#ffd900] font-medium text-zinc-950'
                      : 'bg-zinc-800 text-zinc-100'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="flex gap-1 bg-zinc-800 px-3.5 py-3">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-400"
                      style={{animationDelay: `${i * 150}ms`}}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* input */}
          <div className="flex items-center gap-2 border-t border-zinc-800 px-3 py-3">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder={t('placeholder')}
              className="h-10 flex-1 border-2 border-zinc-700 bg-transparent px-3 text-[13px] text-white outline-none transition placeholder:text-zinc-500 focus:border-[#ffd900]"
            />
            <button
              onClick={send}
              aria-label={t('send')}
              className="flex h-10 w-10 items-center justify-center bg-[#ffd900] text-zinc-950 transition hover:bg-white"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m22 2-7 20-4-9-9-4 20-7z" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* launcher */}
      <button
        onClick={toggleOpen}
        aria-label={t('title')}
        className="flex h-12 w-12 items-center justify-center border-2 border-[#ffd900] bg-zinc-950 text-[#ffd900] shadow-[0_12px_30px_-8px_rgba(0,0,0,0.5)] transition hover:bg-zinc-800"
      >
        {open ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
      </button>
    </div>
  );
}
