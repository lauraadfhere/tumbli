'use client';

import {useEffect, useRef, useState} from 'react';
import {useTranslations, useLocale} from 'next-intl';
import {useRouter} from '@/i18n/navigation';
import Parse, {initParse} from '@/lib/parse';
import {normalizeCvData, type CvData} from '@/lib/cv';
import {parseCvText} from '@/lib/cvparse';
import {ingestFile} from '@/lib/engine/ingest';
import Spinner from './Spinner';
import {incrementTemplateUsage} from '@/lib/templates';

type Msg = {who: 'bot' | 'user'; text: string};

/** Splits "Ahmed Benali - Full-Stack Dev" / "Name, Title" / "Name as Title". */
function splitNameHeadline(answer: string): {name: string; headline: string} {
  const parts = answer.split(/\s*[-–—|•·]\s*|\s+as\s+|\s+for\s+|,\s*/i).map((s) => s.trim()).filter(Boolean);
  return {name: parts[0] ?? answer.trim(), headline: parts.slice(1).join(' ')};
}

export default function CvChatCreator() {
  const t = useTranslations('CvNew');
  const locale = useLocale();
  const router = useRouter();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [step, setStep] = useState(0);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMsgs([{who: 'bot', text: t('chatQ1')}]);
  }, [t]);

  useEffect(() => {
    scrollRef.current?.scrollTo({top: scrollRef.current.scrollHeight, behavior: 'smooth'});
  }, [msgs, busy]);

  async function send() {
    const answer = input.trim();
    if (!answer || busy) return;
    setInput('');
    setMsgs((m) => [...m, {who: 'user', text: answer}]);

    if (step === 0) {
      const {name: n, headline: h} = splitNameHeadline(answer);
      setName(n);
      setHeadline(h);
      setStep(1);
      setMsgs((m) => [...m, {who: 'bot', text: t('chatQ2', {name: n || 'there'})}]);
      return;
    }

    await buildCv(answer);
  }

  /** Parses raw text → creates the CV → opens the editor. */
  async function buildCv(text: string) {
    setBusy(true);
    setMsgs((m) => [...m, {who: 'bot', text: t('chatBuilding')}]);
    try {
      initParse();
      const user = Parse.User.current();
      if (!user) {
        router.replace('/login');
        return;
      }
      const patch = parseCvText(text);
      const data: CvData = normalizeCvData(patch, 'classic');
      if (name) {
        data.basics.fullName = name;
        const parts = name.split(/\s+/);
        data.basics.firstName = parts[0];
        data.basics.lastName = parts.slice(1).join(' ');
      }
      if (headline) {
        data.basics.headline = headline;
        data.basics.useHeadlineAsTitle = true;
      }
      if (!data.summary) {
        data.summary = text.slice(0, 400);
      }

      const cv = new Parse.Object('CV');
      cv.set('owner', user);
      cv.set('title', (name || data.basics.fullName) ? t('chatCvTitle', {name: name || data.basics.fullName}) : t('untitled'));
      cv.set('templateId', 'classic');
      cv.set('data', data);
      cv.set('language', locale);
      cv.set('isPublic', false);
      cv.set('version', 1);
      const acl = new Parse.ACL();
      acl.setReadAccess(user, true);
      acl.setWriteAccess(user, true);
      cv.setACL(acl);
      const saved = await cv.save();
      void incrementTemplateUsage('classic');
      router.push(`/app/cv/${saved.id}/edit`);
    } catch (err) {
      setBusy(false);
      setMsgs((m) => [...m, {who: 'bot', text: (err as {message?: string}).message ?? 'Error'}]);
    }
  }

  /** Attach a Word/PDF/TXT resume — extract its text and build the CV from it. */
  async function attach(file: File) {
    if (busy) return;
    setMsgs((m) => [...m, {who: 'user', text: `📎 ${file.name}`}, {who: 'bot', text: t('chatReading')}]);
    setBusy(true);
    try {
      const {text} = await ingestFile(file);
      setBusy(false);
      if (!text || text.trim().length < 30) {
        setMsgs((m) => [...m, {who: 'bot', text: t('chatNoText')}]);
        return;
      }
      await buildCv(text);
    } catch {
      setBusy(false);
      setMsgs((m) => [...m, {who: 'bot', text: t('chatNoText')}]);
    }
  }

  return (
    <div className="rounded-t-2xl border-2 border-b-0 border-white/15 bg-white">
      <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded bg-zinc-950 text-[#ffd900]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="m12 3 1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3Z" />
          </svg>
        </span>
        <div>
          <p className="text-sm font-semibold text-zinc-950">{t('chatTitle')}</p>
          <p className="text-[11px] text-zinc-400">{t('chatSub')}</p>
        </div>
      </div>

      <div ref={scrollRef} className="flex h-64 flex-col gap-2.5 overflow-y-auto px-4 py-4">
        {msgs.map((m, i) => (
          <div key={i} className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
            m.who === 'bot'
              ? 'self-start rounded-tl-sm bg-zinc-100 text-zinc-800'
              : 'self-end rounded-tr-sm bg-zinc-950 text-white'
          }`}>
            {m.text}
          </div>
        ))}
        {busy && (
          <div className="flex items-center gap-2 self-start rounded-xl rounded-tl-sm bg-zinc-100 px-3.5 py-2.5">
            <Spinner className="h-4 w-4 text-zinc-500" />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 border-t border-zinc-200 px-3 py-3">
        <button
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          title={t('chatAttach')}
          aria-label={t('chatAttach')}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-zinc-200 text-zinc-500 transition hover:border-[#027564] hover:text-[#027564] disabled:opacity-40"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m21.4 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
          </svg>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void attach(f);
            e.target.value = '';
          }}
        />
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          disabled={busy}
          placeholder={step === 0 ? t('chatPh1') : t('chatPh2')}
          className="min-w-0 flex-1 rounded-lg border-2 border-zinc-200 px-3 py-2 text-sm outline-none transition focus:border-[#027564] disabled:opacity-50"
        />
        <button
          onClick={send}
          disabled={busy || !input.trim()}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-[#ffd900] transition hover:bg-[#027564] hover:text-white disabled:opacity-40"
          aria-label="Send"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
