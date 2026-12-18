'use client';

import {useCallback, useEffect, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link, useRouter} from '@/i18n/navigation';
import Parse, {initParse} from '@/lib/parse';
import Wordmark from './Wordmark';
import Spinner from './Spinner';
import SmartTextarea from './SmartTextarea';
import {emptyClData, normalizeClData, draftLetter, applyPreset, CL_PRESETS, type ClPreset, type CoverLetterData} from '@/lib/cl';
import {exportClDoc} from '@/lib/export';
import {normalizeCvData, type CvData} from '@/lib/cv';
import {FONT_STACK} from './CvDocument';
import {snapshotVersion} from '@/lib/versions';
import VersionHistory from './VersionHistory';

type SaveState = 'idle' | 'saving' | 'saved';

const inputClass =
  'w-full rounded-none border-2 border-zinc-900/85 bg-white px-3 py-2 text-sm font-medium text-zinc-900 placeholder:font-normal placeholder:text-zinc-400 outline-none transition focus:border-[#027564] focus:ring-4 focus:ring-[#027564]/15';

const labelClass = 'mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-900';

const FONT_OPTIONS = [
  {id: 'sans', label: 'Geist'},
  {id: 'ui', label: 'Rund'},
  {id: 'serif', label: 'Zilla Slab'},
  {id: 'instrument', label: 'Instrument'},
  {id: 'arial', label: 'Arial'},
  {id: 'georgia', label: 'Georgia'},
  {id: 'times', label: 'Times'},
  {id: 'trebuchet', label: 'Trebuchet'},
  {id: 'mono', label: 'Mono'},
] as const;
const ACCENTS = [
  '#18181b', '#027564', '#ab0300', '#1d4ed8', '#7c3aed', '#b45309',
  '#ffd900', '#db2777', '#0891b2', '#65a30d', '#ea580c', '#475569',
];

export default function CoverLetterEditor() {
  const t = useTranslations('CoverLetter');
  const te = useTranslations('Editor');
  const router = useRouter();
  const [letter, setLetter] = useState<Parse.Object | null>(null);
  const [data, setData] = useState<CoverLetterData | null>(null);
  const [title, setTitle] = useState('');
  const [cv, setCv] = useState<CvData | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [notFound, setNotFound] = useState(false);
  const [draftState, setDraftState] = useState<'idle' | 'done'>('idle');
  const [presetId, setPresetId] = useState<ClPreset['id'] | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [histOpen, setHistOpen] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [today, setToday] = useState('');
  const [cvList, setCvList] = useState<Parse.Object[]>([]);
  const [srcCvId, setSrcCvId] = useState('');
  const [blockMode, setBlockMode] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    initParse();
    const user = Parse.User.current();
    if (!user) {
      router.replace('/login');
      return;
    }

    const acl = new Parse.ACL(user);

    new Parse.Query('CoverLetter')
      .equalTo('owner', user)
      .descending('updatedAt')
      .first()
      .then(async (cl) => {
        if (!cl) {
          cl = new Parse.Object('CoverLetter');
          cl.set('owner', user);
          cl.set('title', '');
          cl.set('data', emptyClData());
          cl.setACL(acl);
          await cl.save();
        }
        setLetter(cl);
        setTitle(cl.get('title') ?? '');
        setData(normalizeClData(cl.get('data') as CoverLetterData | undefined));
        setToday(new Date().toLocaleDateString(undefined, {year: 'numeric', month: 'long', day: 'numeric'}));
      })
      .catch(() => setNotFound(true));

    new Parse.Query('CV')
      .equalTo('owner', user)
      .descending('updatedAt')
      .limit(20)
      .find()
      .then((docs) => {
        setCvList(docs);
        const first = docs[0];
        if (first) {
          setSrcCvId(first.id!);
          setCv(normalizeCvData(first.get('data'), first.get('templateId') ?? 'classic'));
        }
      })
      .catch(() => {});
  }, [router]);

  const scheduleSave = useCallback(
    (next: CoverLetterData, nextTitle?: string) => {
      if (!letter) return;
      setSaveState('saving');
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        try {
          letter.set('data', next);
          if (nextTitle !== undefined) letter.set('title', nextTitle);
          letter.increment('version');
          await letter.save();
          setSaveState('saved');
          const owner = Parse.User.current();
          if (owner) {
            void snapshotVersion('CLVersion', letter, 'coverLetter', owner, letter.get('version') ?? 0, next);
          }
        } catch {
          setSaveState('idle');
        }
      }, 700);
    },
    [letter],
  );

  function update(patch: Partial<CoverLetterData>) {
    if (!data) return;
    const next = {...data, ...patch};
    setData(next);
    scheduleSave(next);
  }

  function onTitle(value: string) {
    setTitle(value);
    if (data) scheduleSave(data, value);
  }

  function pickSourceCv(id: string) {
    setSrcCvId(id);
    const doc = cvList.find((d) => d.id === id);
    if (doc) setCv(normalizeCvData(doc.get('data'), doc.get('templateId') ?? 'classic'));
  }

  function draftFromCv() {
    if (!data) return;
    const sender = cv
      ? {
          name: cv.basics.fullName,
          email: cv.basics.email,
          phone: cv.basics.phone,
          location: cv.basics.location,
        }
      : data.sender;
    const next: CoverLetterData = {
      ...data,
      sender: {...data.sender, ...sender},
      body: draftLetter(cv, data.recipient.jobTitle, data.recipient.company),
      subject: data.subject || (data.recipient.jobTitle ? `Application — ${data.recipient.jobTitle}` : ''),
      greeting: data.greeting || 'Dear Hiring Manager,',
      closing: data.closing || 'Kind regards,',
    };
    setData(next);
    scheduleSave(next);
    setDraftState('done');
  }

  function pickPreset(preset: ClPreset) {
    if (!data) return;
    const filled = applyPreset(preset, data.recipient.jobTitle, data.recipient.company);
    const next: CoverLetterData = {
      ...data,
      greeting: filled.greeting,
      body: filled.body,
      closing: filled.closing,
      subject: data.subject || (data.recipient.jobTitle ? `Application — ${data.recipient.jobTitle}` : ''),
    };
    setPresetId(preset.id);
    setData(next);
    scheduleSave(next);
  }

  // --- draggable paragraph blocks (body split on blank lines) ---
  const bodyParas = (data?.body ?? '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);

  function writeParas(paras: string[]) {
    update({body: paras.join('\n\n')});
  }

  function movePara(from: number, to: number) {
    if (to < 0 || to >= bodyParas.length || from === to) return;
    const next = [...bodyParas];
    next.splice(to, 0, next.splice(from, 1)[0]);
    writeParas(next);
  }

  function jumpTo(sec: string) {
    document.getElementById(`cl-sec-${sec}`)?.scrollIntoView({behavior: 'smooth', block: 'center'});
    setFlash(sec);
    window.setTimeout(() => setFlash(null), 1400);
  }

  const secCls = (sec: string) =>
    flash === sec ? 'rounded-lg bg-[#ffd900]/25 -m-2 p-2 outline outline-2 outline-[#ffd900]' : 'rounded-lg transition';

  function editPara(i: number, text: string) {
    const next = [...bodyParas];
    next[i] = text;
    writeParas(next.filter((s, idx) => idx === i || s.length > 0 || text.length > 0));
  }

  const GREETINGS = [
    'Dear Hiring Manager,',
    `Dear ${data?.recipient.name || 'Mr./Ms. Surname'},`,
    'Dear Sir or Madam,',
    'To whom it may concern,',
    'Hello,',
  ];
  const CLOSINGS = [
    'Kind regards,',
    'Sincerely,',
    'Best regards,',
    'Yours faithfully,',
    'Warm regards,',
  ];

  if (notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-100">
        <p className="text-sm text-zinc-500">{t('loadError')}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-100">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  const paragraphs = data.body.split(/\n{2,}/).filter((p) => p.trim());

  return (
    <div className="flex min-h-screen flex-col bg-zinc-100">
      {/* Chrome bar */}
      <header className="flex items-center gap-4 bg-zinc-950 px-4 py-2.5 text-white">
        <Link href="/app" aria-label={t('back')} className="text-zinc-400 transition hover:text-[#ffd900]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
        <Wordmark dark size="text-base" />
        <input
          value={title}
          onChange={(e) => onTitle(e.target.value)}
          placeholder={t('untitled')}
          className="w-56 rounded-none border border-transparent bg-transparent px-2 py-1 text-sm font-medium text-zinc-200 outline-none transition placeholder:text-zinc-500 hover:border-zinc-700 focus:border-[#ffd900]"
        />
        <span className="hidden text-[11px] text-zinc-500 sm:block">
          {saveState === 'saving' ? t('saving') : saveState === 'saved' ? `☁ ${t('saved')}` : ''}
        </span>
        <div className="flex-1" />
        {letter && (
          <div className="relative">
            <button
              onClick={() => setHistOpen((o) => !o)}
              className="flex items-center gap-1.5 rounded-none border border-zinc-600 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.08em] text-zinc-300 transition hover:border-[#ffd900] hover:text-[#ffd900]"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" />
                <path d="M12 7v5l3.5 2" />
              </svg>
              {t('history')}
            </button>
            {histOpen && (
              <>
                <button
                  type="button"
                  aria-hidden="true"
                  tabIndex={-1}
                  className="fixed inset-0 z-10 cursor-default"
                  onClick={() => setHistOpen(false)}
                />
                <div className="absolute end-0 top-full z-20 mt-1.5 rounded-none border border-zinc-200 bg-white p-1.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)]">
                  <VersionHistory
                    className="CLVersion"
                    parent={letter}
                    parentField="coverLetter"
                    labels={{empty: t('histEmpty'), restore: t('histRestore'), exportV: t('histExport'), restored: t('histRestored')}}
                    onRestore={(snapshot) => {
                      const restored = normalizeClData(snapshot as CoverLetterData);
                      setData(restored);
                      scheduleSave(restored);
                    }}
                    onExport={(snapshot, v) => {
                      exportClDoc(normalizeClData(snapshot as CoverLetterData), `${title || 'cover-letter'}-v${v}`, today);
                    }}
                  />
                </div>
              </>
            )}
          </div>
        )}
        <div className="relative">
          <button
            onClick={() => setExportOpen((o) => !o)}
            className="flex items-center gap-1.5 rounded-none bg-[#ffd900] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.08em] text-zinc-950 transition hover:bg-yellow-300"
          >
            ⤓ {t('download')} ▾
          </button>
          {exportOpen && (
            <>
              <button
                type="button"
                aria-hidden="true"
                tabIndex={-1}
                className="fixed inset-0 z-10 cursor-default"
                onClick={() => setExportOpen(false)}
              />
              <div className="absolute end-0 top-full z-20 mt-1.5 w-44 rounded-none border border-zinc-200 bg-white p-1.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)]">
                <button
                  type="button"
                  onClick={() => {
                    window.print();
                    setExportOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-none px-3 py-2 text-start text-xs font-medium text-zinc-700 transition hover:bg-zinc-950 hover:text-[#ffd900]"
                >
                  {te('exportPdf')} <span className="font-mono text-[9px] font-bold text-zinc-400">PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportClDoc(data, title || 'cover-letter', today);
                    setExportOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-none px-3 py-2 text-start text-xs font-medium text-zinc-700 transition hover:bg-zinc-950 hover:text-[#ffd900]"
                >
                  {te('exportDoc')} <span className="font-mono text-[9px] font-bold text-zinc-400">DOC</span>
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Template switcher — dropdown under the header */}
      <div className="border-b border-zinc-200 bg-white">
        <div className="flex items-center gap-3 px-4 py-2.5">
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.1em] text-zinc-400">{t('presets')}</span>
          <select
            value={presetId ?? ''}
            onChange={(e) => {
              const p = CL_PRESETS.find((x) => x.id === e.target.value);
              if (p) pickPreset(p);
            }}
            className="w-64 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-[#ffd900]/40"
          >
            <option value="" disabled>{t('pickPreset')}</option>
            {CL_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {t(`preset${p.id[0].toUpperCase()}${p.id.slice(1)}`)}
              </option>
            ))}
          </select>
          {presetId && (
            <span className="truncate text-[11px] text-zinc-400">
              {t(`preset${presetId[0].toUpperCase()}${presetId.slice(1)}Desc`)}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1">
        {/* Form — yellow zone */}
        <div className="w-full max-w-xl bg-[#ffd900] p-6 lg:p-8">
          <div className="space-y-6 rounded-none border-2 border-zinc-950 bg-white p-6 shadow-[0_18px_45px_-18px_rgba(0,0,0,0.35)]">
            {/* Auto-draft — pick the source CV */}
            {cvList.length > 0 && (
              <div>
                <label className={labelClass}>{t('srcCv')}</label>
                <select className={inputClass} value={srcCvId} onChange={(e) => pickSourceCv(e.target.value)}>
                  {cvList.map((d) => (
                    <option key={d.id} value={d.id}>{d.get('title') || '—'}</option>
                  ))}
                </select>
              </div>
            )}
            <button
              onClick={draftFromCv}
              className="flex w-full items-center justify-center gap-2 rounded-none bg-zinc-950 px-4 py-3 text-sm font-bold text-[#ffd900] transition hover:bg-zinc-800"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 3l1.7 4.8 4.8 1.7-4.8 1.7L12 16l-1.7-4.8-4.8-1.7 4.8-1.7L12 3zM19 15l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9L19 15z" />
              </svg>
              {draftState === 'done' ? t('drafted') : t('draftFromCv')}
            </button>

            {/* Sender */}
            {/* Design — font + accent colour */}
            <section>
              <h2 className="mb-3 border-b-2 border-zinc-950 pb-2 font-alt text-sm font-bold uppercase tracking-[0.1em] text-zinc-950">
                {t('design')}
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>{te('font')}</label>
                  <select
                    className={inputClass}
                    value={data.layout.font}
                    onChange={(e) => update({layout: {...data.layout, font: e.target.value}})}
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>{f.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>{te('colors')}</label>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {ACCENTS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => update({layout: {...data.layout, accent: c}})}
                        aria-label={c}
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          data.layout.accent === c ? 'scale-110 border-zinc-950' : 'border-zinc-300 hover:border-zinc-950'
                        }`}
                        style={{backgroundColor: c}}
                      />
                    ))}
                    <input
                      type="color"
                      value={data.layout.accent}
                      onChange={(e) => update({layout: {...data.layout, accent: e.target.value}})}
                      title={te('customColor')}
                      className="h-6 w-6 cursor-pointer rounded-full border-2 border-dashed border-zinc-400 bg-white p-0"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section id="cl-sec-sender" className={secCls('sender')}>
              <h2 className="mb-3 border-b-2 border-zinc-950 pb-2 font-alt text-sm font-bold uppercase tracking-[0.1em] text-zinc-950">
                {t('sender')}
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className={labelClass}>{t('yourName')}</label>
                  <input className={inputClass} value={data.sender.name} onChange={(e) => update({sender: {...data.sender, name: e.target.value}})} />
                </div>
                <div>
                  <label className={labelClass}>{t('email')}</label>
                  <input className={inputClass} value={data.sender.email} onChange={(e) => update({sender: {...data.sender, email: e.target.value}})} />
                </div>
                <div>
                  <label className={labelClass}>{t('phone')}</label>
                  <input className={inputClass} value={data.sender.phone} onChange={(e) => update({sender: {...data.sender, phone: e.target.value}})} />
                </div>
                <div className="col-span-2">
                  <label className={labelClass}>{t('location')}</label>
                  <input className={inputClass} value={data.sender.location} onChange={(e) => update({sender: {...data.sender, location: e.target.value}})} />
                </div>
              </div>
            </section>

            {/* Recipient */}
            <section id="cl-sec-recipient" className={secCls('recipient')}>
              <h2 className="mb-3 border-b-2 border-zinc-950 pb-2 font-alt text-sm font-bold uppercase tracking-[0.1em] text-zinc-950">
                {t('recipient')}
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>{t('hiringManager')}</label>
                  <input className={inputClass} value={data.recipient.name} placeholder={t('hmPlaceholder')} onChange={(e) => update({recipient: {...data.recipient, name: e.target.value}})} />
                </div>
                <div>
                  <label className={labelClass}>{t('company')}</label>
                  <input className={inputClass} value={data.recipient.company} onChange={(e) => update({recipient: {...data.recipient, company: e.target.value}})} />
                </div>
                <div>
                  <label className={labelClass}>{t('jobTitle')}</label>
                  <input className={inputClass} value={data.recipient.jobTitle} onChange={(e) => update({recipient: {...data.recipient, jobTitle: e.target.value}})} />
                </div>
                <div>
                  <label className={labelClass}>{t('location')}</label>
                  <input className={inputClass} value={data.recipient.location} onChange={(e) => update({recipient: {...data.recipient, location: e.target.value}})} />
                </div>
                <div className="col-span-2">
                  <label className={labelClass}>{t('subject')}</label>
                  <input className={inputClass} value={data.subject} placeholder={t('subjectPlaceholder')} onChange={(e) => update({subject: e.target.value})} />
                </div>
              </div>
            </section>

            {/* Letter */}
            <section id="cl-sec-letter" className={secCls('letter')}>
              <h2 className="mb-3 border-b-2 border-zinc-950 pb-2 font-alt text-sm font-bold uppercase tracking-[0.1em] text-zinc-950">
                {t('letter')}
              </h2>
              <div className="space-y-3">
                <div>
                  <label className={labelClass}>{t('greeting')}</label>
                  <select
                    className={`${inputClass} mb-2`}
                    value={GREETINGS.includes(data.greeting) ? data.greeting : ''}
                    onChange={(e) => e.target.value && update({greeting: e.target.value})}
                  >
                    <option value="">{t('pickGreeting')}</option>
                    {GREETINGS.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                  <input className={inputClass} value={data.greeting} onChange={(e) => update({greeting: e.target.value})} />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className={labelClass}>{t('body')}</label>
                    <button
                      type="button"
                      onClick={() => setBlockMode((b) => !b)}
                      className={`mb-2 flex items-center gap-1.5 rounded-lg border-2 px-2.5 py-1 font-ui text-[10px] font-bold uppercase tracking-wide transition ${
                        blockMode ? 'border-zinc-950 bg-zinc-950 text-[#ffd900]' : 'border-zinc-300 text-zinc-500 hover:border-zinc-950 hover:text-zinc-950'
                      }`}
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <circle cx="8" cy="6" r="1.6" /><circle cx="8" cy="12" r="1.6" /><circle cx="8" cy="18" r="1.6" />
                        <circle cx="16" cy="6" r="1.6" /><circle cx="16" cy="12" r="1.6" /><circle cx="16" cy="18" r="1.6" />
                      </svg>
                      {t('blocks')}
                    </button>
                  </div>
                  {blockMode ? (
                    <div className="space-y-2">
                      {bodyParas.map((p, i) => (
                        <ParaBlock
                          key={i}
                          index={i}
                          text={p}
                          count={bodyParas.length}
                          dragging={dragIdx === i}
                          over={overIdx === i && dragIdx !== i}
                          onDragStart={() => setDragIdx(i)}
                          onDragEnter={() => setOverIdx(i)}
                          onDrop={() => {
                            if (dragIdx !== null) movePara(dragIdx, i);
                            setDragIdx(null);
                            setOverIdx(null);
                          }}
                          onDragEnd={() => { setDragIdx(null); setOverIdx(null); }}
                          onChange={(v) => editPara(i, v)}
                          onRemove={() => writeParas(bodyParas.filter((_, j) => j !== i))}
                          onMove={(d) => movePara(i, i + d)}
                        />
                      ))}
                      <button
                        type="button"
                        onClick={() => writeParas([...bodyParas, ''])}
                        className="w-full rounded-lg border-2 border-dashed border-zinc-300 px-3 py-2 text-xs font-medium text-zinc-500 transition hover:border-zinc-950 hover:text-zinc-950"
                      >
                        + {t('addPara')}
                      </button>
                    </div>
                  ) : (
                    <>
                      <SmartTextarea
                        minH="min-h-56"
                        value={data.body}
                        placeholder={t('bodyPlaceholder')}
                        onChange={(v) => update({body: v})}
                        labels={{bullet: te('toolBullet'), dash: te('toolDash'), metric: te('toolMetric'), verbs: te('toolVerbs'), ai: te('aiSuggest')}}
                      />
                      <p className="mt-1 text-[11px] text-zinc-500">{t('bodyHint')}</p>
                    </>
                  )}
                </div>
                <div>
                  <label className={labelClass}>{t('closing')}</label>
                  <select
                    className={`${inputClass} mb-2`}
                    value={CLOSINGS.includes(data.closing) ? data.closing : ''}
                    onChange={(e) => e.target.value && update({closing: e.target.value})}
                  >
                    <option value="">{t('pickClosing')}</option>
                    {CLOSINGS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input className={inputClass} value={data.closing} onChange={(e) => update({closing: e.target.value})} />
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Preview */}
        <div className="hidden flex-1 overflow-y-auto p-8 lg:block" id="cv-print-area">
          <div
            className="mx-auto max-w-[720px] bg-white px-14 py-14 shadow-[0_18px_45px_-18px_rgba(0,0,0,0.3)]"
            style={{fontFamily: FONT_STACK[data.layout.font] ?? FONT_STACK.sans}}
          >
            {/* Sender — click to edit */}
            <PreviewZone onClick={() => jumpTo('sender')}>
              <div className="text-end">
                <p className="text-xl font-semibold" style={{color: data.layout.accent}}>{data.sender.name || '—'}</p>
                <p className="mt-1 text-xs leading-5 text-zinc-500">
                  {[data.sender.location, data.sender.email, data.sender.phone].filter(Boolean).join(' · ')}
                </p>
              </div>
            </PreviewZone>

            <p className="mt-8 text-sm text-zinc-600">{data.date || today}</p>

            {/* Recipient + subject — click to edit */}
            <PreviewZone onClick={() => jumpTo('recipient')} className="mt-4">
              <div className="mt-2 text-sm leading-6 text-zinc-800">
                {data.recipient.name && <p className="font-semibold">{data.recipient.name}</p>}
                {data.recipient.company && <p>{data.recipient.company}</p>}
                {data.recipient.location && <p>{data.recipient.location}</p>}
              </div>

              {data.subject && (
                <p className="mt-6 text-sm font-bold" style={{color: data.layout.accent}}>
                  {t('subjectPrefix')}: {data.subject}
                </p>
              )}
            </PreviewZone>

            {/* Letter — click to edit */}
            <PreviewZone onClick={() => jumpTo('letter')} className="mt-6">
              <p className="text-sm font-medium text-zinc-900">{data.greeting}</p>

              <div className="mt-4 space-y-4 text-sm leading-7 text-zinc-800">
                {paragraphs.length ? (
                  paragraphs.map((p, i) => <p key={i}>{p}</p>)
                ) : (
                  <p className="italic text-zinc-400">{t('emptyPreview')}</p>
                )}
              </div>

              <p className="mt-8 text-sm text-zinc-800">{data.closing}</p>
              <p className="font-hand mt-6 text-3xl text-zinc-900">{data.sender.name}</p>
            </PreviewZone>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A clickable preview zone — hover pencil affordance that jumps the editor to the matching section. */
function PreviewZone({children, onClick, className = ''}: {children: React.ReactNode; onClick: () => void; className?: string}) {
  return (
    <div
      role="button"
      tabIndex={-1}
      onClick={onClick}
      className={`group/z relative -m-2 cursor-pointer rounded-lg p-2 transition hover:bg-[#ffd900]/15 hover:outline hover:outline-2 hover:outline-[#ffd900]/70 ${className}`}
    >
      <span className="pointer-events-none absolute -end-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-950 text-[#ffd900] opacity-0 shadow transition group-hover/z:opacity-100">
        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      </span>
      {children}
    </div>
  );
}

/** A draggable letter paragraph — grip + ↑↓ fallback + inline textarea. */
function ParaBlock({
  index,
  text,
  count,
  dragging,
  over,
  onDragStart,
  onDragEnter,
  onDrop,
  onDragEnd,
  onChange,
  onRemove,
  onMove,
}: {
  index: number;
  text: string;
  count: number;
  dragging: boolean;
  over: boolean;
  onDragStart: () => void;
  onDragEnter: () => void;
  onDrop: () => void;
  onDragEnd: () => void;
  onChange: (v: string) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  return (
    <div
      onDragEnter={onDragEnter}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      className={`rounded-lg border-2 bg-white transition ${
        over ? 'border-[#ffd900] shadow-[inset_0_3px_0_#ffd900]' : 'border-zinc-200'
      } ${dragging ? 'opacity-50' : ''}`}
    >
      <div className="flex items-center gap-1 border-b border-zinc-100 px-2 py-1.5">
        <span
          draggable
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          className="cursor-grab rounded px-1.5 py-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-950 active:cursor-grabbing"
          title="Drag to reorder"
        >
          <svg width="10" height="14" viewBox="0 0 10 16" fill="currentColor" aria-hidden="true">
            <circle cx="2.5" cy="2" r="1.4" /><circle cx="7.5" cy="2" r="1.4" />
            <circle cx="2.5" cy="8" r="1.4" /><circle cx="7.5" cy="8" r="1.4" />
            <circle cx="2.5" cy="14" r="1.4" /><circle cx="7.5" cy="14" r="1.4" />
          </svg>
        </span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">¶{index + 1}</span>
        <span className="ms-auto flex items-center gap-0.5">
          <button type="button" onClick={() => onMove(-1)} disabled={index === 0} className="rounded p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-30" aria-label="Move up">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6" /></svg>
          </button>
          <button type="button" onClick={() => onMove(1)} disabled={index === count - 1} className="rounded p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-30" aria-label="Move down">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
          </button>
          <button type="button" onClick={onRemove} className="rounded p-1 text-zinc-400 transition hover:bg-red-50 hover:text-red-600" aria-label="Delete paragraph">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </span>
      </div>
      <textarea
        value={text}
        onChange={(e) => onChange(e.target.value)}
        rows={Math.min(6, Math.max(2, Math.ceil(text.length / 60)))}
        className="w-full resize-y rounded-b-lg bg-transparent px-3 py-2 text-[13px] leading-5 text-zinc-800 outline-none placeholder-zinc-300"
        placeholder="…"
      />
    </div>
  );
}
