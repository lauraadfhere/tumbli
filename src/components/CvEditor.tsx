'use client';

import {use, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {useRouter, Link} from '@/i18n/navigation';
import Parse, {initParse} from '@/lib/parse';
import {normalizeCvData, moveItem, resolveSectionOrder, type CvData, type CvExperience, type CvEducation, type CvSectionKey, type CvTemplate, CV_TEMPLATES, FONT_OPTIONS, SIZE_OPTIONS, SPACING_OPTIONS, PAD_OPTIONS, ACCENTS} from '@/lib/cv';
import {parseCvText, extractPdfText} from '@/lib/cvparse';
import {atsReport, stageCompletion, suggestSkills, suggestBullets, titleSuggestions, SUMMARY_STARTERS, applyStarter, cvIssues, countIssues, applyFixes, type FixKind} from '@/lib/ats';
import CvDocument from './CvDocument';
import AiAssist from './AiAssist';
import Spinner from './Spinner';
import SmartTextarea from './SmartTextarea';
import LanguageSwitcher from './LanguageSwitcher';
import {exportCvDoc, exportCvTxt, exportCvTex, buildCvTex} from '@/lib/export';
import {snapshotVersion} from '@/lib/versions';
import VersionHistory from './VersionHistory';
import {TemplatePicker, DesignPanel, FixMistakesPanel} from './CvPanels';

const inputClass =
  'w-full rounded-none border-2 border-zinc-900/85 bg-white px-4 py-3 text-sm font-semibold text-zinc-950 placeholder:font-normal placeholder-zinc-400 outline-none transition focus:border-[#027564] focus:ring-4 focus:ring-[#027564]/15';
const labelClass = 'mb-1 block font-ui text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-zinc-800';
const chipClass =
  'rounded-full border border-zinc-300 bg-white px-3 py-1 text-xs font-medium text-zinc-700 transition hover:border-zinc-950 hover:bg-zinc-950 hover:text-white';

const STAGES = ['contact', 'summary', 'experience', 'education', 'skills', 'arrange', 'review'] as const;
type Stage = (typeof STAGES)[number];
type SaveState = 'idle' | 'saving' | 'saved';

const OPTIONAL_FIELDS = ['birthDate', 'birthPlace', 'drivingLicence', 'sex'] as const;
type OptionalField = (typeof OPTIONAL_FIELDS)[number];


type DragZone = 'exp' | 'edu' | 'sec';

const STAGE_ICONS: Record<Stage, React.ReactNode> = {
  contact: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
    </svg>
  ),
  summary: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M4 5h16M4 10h16M4 15h10M4 20h7" />
    </svg>
  ),
  experience: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="7" width="18" height="13" rx="1.5" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
    </svg>
  ),
  education: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="m3 9 9-4 9 4-9 4-9-4Z" />
      <path d="M7 11.5V16c0 1.5 2.5 3 5 3s5-1.5 5-3v-4.5M21 9v5" />
    </svg>
  ),
  skills: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  arrange: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01" />
    </svg>
  ),
  review: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 3 4.5 6v5.5c0 4.5 3 8 7.5 9.5 4.5-1.5 7.5-5 7.5-9.5V6L12 3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
};

function TbBtn({
  icon, label, badge, badgeClass, on, onClick,
}: {
  icon?: React.ReactNode;
  label: string;
  badge?: string | number;
  badgeClass?: string;
  on?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 font-ui text-[11px] font-bold transition ${
        on ? 'bg-zinc-950 text-[#ffd900]' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
      }`}
    >
      {icon}
      {label}
      {badge !== undefined && (
        <span className={`rounded-full px-1.5 py-px text-[9px] font-extrabold ${badgeClass ?? 'bg-zinc-100 text-zinc-500'}`}>
          {badge}
        </span>
      )}
    </button>
  );
}

function GripIcon() {
  return (
    <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" aria-hidden="true">
      {[2, 8, 14].map((y) =>
        [2, 8].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />),
      )}
    </svg>
  );
}

function ToolMenu({
  label,
  children,
  icon,
}: {
  label: string;
  icon?: React.ReactNode;
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-none px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
      >
        {icon}
        {label}
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <>
          <button
            type="button"
            aria-hidden="true"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setOpen(false)}
            tabIndex={-1}
          />
          <div className="absolute bottom-full start-0 z-20 mb-1.5 min-w-36 rounded-none border border-zinc-200 bg-white p-1.5 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.2)]">
            {children(() => setOpen(false))}
          </div>
        </>
      )}
    </div>
  );
}

function MoveButtons({
  i,
  len,
  onMove,
  upLabel,
  downLabel,
}: {
  i: number;
  len: number;
  onMove: (to: number) => void;
  upLabel: string;
  downLabel: string;
}) {
  const btn =
    'flex h-6 w-6 items-center justify-center rounded-none border border-zinc-200 text-zinc-500 transition hover:border-zinc-950 hover:text-zinc-950 disabled:opacity-30';
  return (
    <span className="flex items-center gap-0.5">
      <button type="button" disabled={i === 0} onClick={() => onMove(i - 1)} aria-label={upLabel} className={btn}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="m6 15 6-6 6 6" />
        </svg>
      </button>
      <button type="button" disabled={i === len - 1} onClick={() => onMove(i + 1)} aria-label={downLabel} className={btn}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
    </span>
  );
}

function DndEntryCard({
  i,
  len,
  dragging,
  dropTarget,
  labels,
  onGripStart,
  onGripEnd,
  onOver,
  onLeave,
  onDrop,
  onMove,
  children,
}: {
  i: number;
  len: number;
  dragging: boolean;
  dropTarget: boolean;
  labels: {entry: string; up: string; down: string; hint: string};
  onGripStart: (e: React.DragEvent) => void;
  onGripEnd: () => void;
  onOver: (e: React.DragEvent) => void;
  onLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onMove: (to: number) => void;
  children: React.ReactNode;
}) {
  return (
    <div
      onDragOver={onOver}
      onDragLeave={onLeave}
      onDrop={onDrop}
      className={`rounded-none border bg-zinc-50 p-4 transition ${
        dragging ? 'border-dashed border-[#027564] opacity-50' : 'border-zinc-200'
      } ${dropTarget ? 'shadow-[inset_0_3px_0_0_#027564]' : ''}`}
    >
      <div className="mb-3 -mt-1 flex items-center gap-2">
        <span
          draggable
          onDragStart={onGripStart}
          onDragEnd={onGripEnd}
          title={labels.hint}
          className="flex h-5 w-5 cursor-grab items-center justify-center text-zinc-300 transition hover:text-zinc-600 active:cursor-grabbing"
        >
          <GripIcon />
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-zinc-400">
          {labels.entry}
        </span>
        <span className="ml-auto">
          <MoveButtons i={i} len={len} onMove={onMove} upLabel={labels.up} downLabel={labels.down} />
        </span>
      </div>
      {children}
    </div>
  );
}

function DndSectionTile({
  i,
  len,
  glyph,
  label,
  count,
  dragging,
  dropTarget,
  labels,
  onGripStart,
  onGripEnd,
  onOver,
  onLeave,
  onDrop,
  onMove,
}: {
  i: number;
  len: number;
  glyph: string;
  label: string;
  count: string;
  dragging: boolean;
  dropTarget: boolean;
  labels: {up: string; down: string; hint: string};
  onGripStart: (e: React.DragEvent) => void;
  onGripEnd: () => void;
  onOver: (e: React.DragEvent) => void;
  onLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onMove: (to: number) => void;
}) {
  return (
    <div
      onDragOver={onOver}
      onDragLeave={onLeave}
      onDrop={onDrop}
      className={`flex items-center gap-3 rounded-none border-2 bg-white px-4 py-3 transition ${
        dragging ? 'border-dashed border-[#027564] opacity-50' : 'border-zinc-900/85'
      } ${dropTarget ? 'shadow-[inset_0_3px_0_0_#027564]' : ''}`}
    >
      <span
        draggable
        onDragStart={onGripStart}
        onDragEnd={onGripEnd}
        title={labels.hint}
        className="flex h-7 w-6 cursor-grab items-center justify-center text-zinc-300 transition hover:text-zinc-600 active:cursor-grabbing"
      >
        <GripIcon />
      </span>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-none bg-zinc-950 text-sm font-bold text-[#ffd900]">
        {glyph}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-bold text-zinc-950">{label}</span>
        <span className="block text-[11px] text-zinc-400">{count}</span>
      </span>
      <span className="ml-auto">
        <MoveButtons i={i} len={len} onMove={onMove} upLabel={labels.up} downLabel={labels.down} />
      </span>
    </div>
  );
}

export default function CvEditor({params}: {params: Promise<{cvId: string}>}) {
  const {cvId} = use(params);
  const t = useTranslations('Editor');
  const router = useRouter();
  const [data, setData] = useState<CvData | null>(null);
  const [cvObject, setCvObject] = useState<Parse.Object | null>(null);
  const [cvTitle, setCvTitle] = useState('');
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [notFound, setNotFound] = useState(false);
  const [stage, setStage] = useState<Stage>('contact');
  const [extras, setExtras] = useState<Set<OptionalField>>(new Set());
  const [zoomed, setZoomed] = useState(false);
  const [latexMode, setLatexMode] = useState(false);
  const texSource = useMemo(() => (data ? buildCvTex(data) : ''), [data]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [fillState, setFillState] = useState<'idle' | 'busy' | 'done' | 'fail'>('idle');
  const [pasteNote, setPasteNote] = useState(false);
  const [drag, setDrag] = useState<{zone: DragZone; i: number} | null>(null);
  const [dropAt, setDropAt] = useState<number | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [designOpen, setDesignOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistText, setAssistText] = useState('');
  const [linkCopied, setLinkCopied] = useState(false);
  const [mistakesOpen, setMistakesOpen] = useState(false);
  const [fixApplied, setFixApplied] = useState(0);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const importInput = useRef<HTMLInputElement>(null);
  const past = useRef<CvData[]>([]);
  const future = useRef<CvData[]>([]);

  useEffect(() => {
    initParse();
    const user = Parse.User.current();
    if (!user) {
      router.replace('/login');
      return;
    }
    new Parse.Query('CV')
      .get(cvId)
      .then((cv) => {
        setCvObject(cv);
        setCvTitle(cv.get('title') ?? '');
        const stored = cv.get('data') as CvData | undefined;
        const normalized = normalizeCvData(stored, cv.get('templateId') ?? 'classic');
        setData(normalized);
        const enabled = OPTIONAL_FIELDS.filter((f) => normalized.basics[f]);
        if (enabled.length) setExtras(new Set(enabled));
      })
      .catch(() => setNotFound(true));
  }, [cvId, router]);

  const scheduleSave = useCallback(
    (next: CvData, title?: string) => {
      if (!cvObject) return;
      setSaveState('saving');
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        try {
          cvObject.set('data', next);
          cvObject.set('templateId', next.layout.template);
          if (title !== undefined) cvObject.set('title', title);
          cvObject.increment('version');
          await cvObject.save();
          setSaveState('saved');
          const owner = Parse.User.current();
          if (owner) {
            void snapshotVersion('CVVersion', cvObject, 'cv', owner, cvObject.get('version') ?? 0, next);
          }
        } catch {
          setSaveState('idle');
        }
      }, 700);
    },
    [cvObject],
  );

  const update = useCallback(
    (patch: Partial<CvData>) => {
      if (!data) return;
      past.current = [...past.current.slice(-40), data];
      future.current = [];
      setCanUndo(true);
      setCanRedo(false);
      const next = {...data, ...patch};
      setData(next);
      scheduleSave(next);
    },
    [data, scheduleSave],
  );

  function applySnapshot(next: CvData) {
    setData(next);
    scheduleSave(next);
  }

  function undo() {
    const prev = past.current.pop();
    if (!prev || !data) return;
    future.current.push(data);
    setCanUndo(past.current.length > 0);
    setCanRedo(true);
    applySnapshot(prev);
  }

  function redo() {
    const next = future.current.pop();
    if (!next || !data) return;
    past.current.push(data);
    setCanRedo(future.current.length > 0);
    setCanUndo(true);
    applySnapshot(next);
  }

  const updateBasics = (patch: Partial<CvData['basics']>) => {
    if (!data) return;
    const basics = {...data.basics, ...patch};
    if ('firstName' in patch || 'lastName' in patch) {
      basics.fullName = `${basics.firstName} ${basics.lastName}`.trim();
    }
    update({basics});
  };

  const updateExperience = (idx: number, patch: Partial<CvExperience>) =>
    data && update({experience: data.experience.map((e, i) => (i === idx ? {...e, ...patch} : e))});

  const updateEducation = (idx: number, patch: Partial<CvEducation>) =>
    data && update({education: data.education.map((e, i) => (i === idx ? {...e, ...patch} : e))});

  // ---------- Drag & drop reordering ----------

  const dndStart = (zone: DragZone, i: number, e: React.DragEvent) => {
    setDrag({zone, i});
    e.dataTransfer.effectAllowed = 'move';
  };
  const dndEnd = () => {
    setDrag(null);
    setDropAt(null);
  };
  const dndOver = (zone: DragZone, i: number, e: React.DragEvent) => {
    if (drag?.zone !== zone) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDropAt(i);
  };
  const dndLeave = (i: number) => setDropAt((d) => (d === i ? null : d));
  const dndDrop = (zone: DragZone, i: number, reorder: (from: number, to: number) => void, e: React.DragEvent) => {
    e.preventDefault();
    if (drag?.zone === zone && drag.i !== i) reorder(drag.i, i);
    setDrag(null);
    setDropAt(null);
  };

  function onPhoto(file: File) {
    const reader = new FileReader();
    reader.onload = () => updateBasics({photoUrl: String(reader.result)});
    reader.readAsDataURL(file);
  }

  const applyParse = useCallback(
    (text: string) => {
      const patch = parseCvText(text);
      if (!data) return;
      const has = Object.keys(patch).length > 0;
      if (!has) {
        setFillState('fail');
        return;
      }
      update({
        basics: {...data.basics, ...(patch.basics ?? {})},
        summary: patch.summary ?? data.summary,
        experience: patch.experience?.length ? patch.experience : data.experience,
        education: patch.education?.length ? patch.education : data.education,
        skills: patch.skills?.length ? [...new Set([...data.skills, ...patch.skills])] : data.skills,
      });
      setFillState('done');
    },
    [data, update],
  );

  // Smart paste — pasting CV text anywhere outside a form field auto-fills the editor
  useEffect(() => {
    function onDocPaste(e: ClipboardEvent) {
      const tgt = e.target as HTMLElement | null;
      if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.isContentEditable)) return;
      const text = e.clipboardData?.getData('text/plain') ?? '';
      if (!data || text.trim().length < 80) return;
      e.preventDefault();
      setFillState('busy');
      applyParse(text);
      setPasteNote(true);
      window.setTimeout(() => setPasteNote(false), 4000);
    }
    document.addEventListener('paste', onDocPaste);
    return () => document.removeEventListener('paste', onDocPaste);
  }, [data, applyParse]);

  async function onImport(file: File) {
    setFillState('busy');
    try {
      const text = file.name.toLowerCase().endsWith('.pdf')
        ? await extractPdfText(file)
        : await file.text();
      applyParse(text);
    } catch {
      setFillState('fail');
    }
  }

  function onPromptFill() {
    if (!prompt.trim() || !data) return;
    setFillState('busy');
    applyParse(prompt);
  }

  const report = useMemo(() => (data ? atsReport(data) : null), [data]);

  if (notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-zinc-400">
        CV not found.
      </div>
    );
  }

  if (!data || !report) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  const template = (data.layout.template || 'classic') as CvTemplate;
  const stageIdx = STAGES.indexOf(stage);
  const scoreTone =
    report.score >= 75 ? 'text-[#5eead4]' : report.score >= 45 ? 'text-amber-400' : 'text-red-400';
  const scoreLabel =
    report.score >= 75
      ? t('atsExcellent')
      : report.score >= 45
        ? t('atsGood')
        : report.score >= 20
          ? t('atsNeedsWork')
          : t('atsWeak');
  const missingExtras = OPTIONAL_FIELDS.filter((f) => !extras.has(f) && !data.basics[f]);
  const issueGroups = data ? cvIssues(data) : [];
  const issueCount = countIssues(issueGroups);
  const runFix = (kinds: FixKind[]) => {
    const {data: next, count} = applyFixes(data, kinds);
    if (!count) return;
    update(next);
    setFixApplied(count);
    setTimeout(() => setFixApplied(0), 4000);
  };

  function stagePane(s: Stage) {
    if (!data) return null;
    switch (s) {
      case 'contact':
        return (
          <div className="space-y-5">
            {/* Smart fill — upload CV or describe yourself */}
            <div className="rounded-none border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50/60 p-4">
              <div className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" aria-hidden="true">
                  <path d="m12 3 1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3Z" />
                  <path d="M19 15l.9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9L19 15Z" />
                </svg>
                <h3 className="font-alt text-[15px] font-semibold text-zinc-950">{t('smartFill')}</h3>
              </div>
              <p className="mt-1.5 text-xs leading-5 text-zinc-600">{t('smartFillHint')}</p>
              <button
                type="button"
                onClick={() => importInput.current?.click()}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-none border border-dashed border-violet-300 bg-white/70 px-4 py-3 text-xs font-medium text-zinc-600 transition hover:border-violet-500 hover:text-violet-700"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z" />
                  <path d="M14 2v6h6M12 18v-6m0 0-3 3m3-3 3 3" />
                </svg>
                {t('importCv')}
              </button>
              <input
                ref={importInput}
                type="file"
                accept=".pdf,.txt,.md"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) onImport(e.target.files[0]);
                  e.target.value = '';
                }}
              />
              <div className="mt-3 rounded-none border border-zinc-200 bg-white p-2">
                <textarea
                  className="w-full resize-none bg-transparent px-1.5 py-1 text-sm text-zinc-900 placeholder-zinc-400 outline-none"
                  rows={3}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={t('describeSelf')}
                />
                <div className="flex items-center justify-end px-1 pb-0.5">
                  <button
                    type="button"
                    onClick={onPromptFill}
                    disabled={!prompt.trim() || fillState === 'busy'}
                    className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-700 to-indigo-600 px-3.5 py-1.5 font-ui text-[11px] font-bold uppercase tracking-wide text-white shadow-sm transition hover:from-violet-800 hover:to-indigo-700 disabled:opacity-40"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="m12 3 1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3Z" />
                    </svg>
                    {fillState === 'busy' ? t('parsing') : t('autofill')}
                  </button>
                </div>
              </div>
              {fillState === 'done' && (
                <p className="mt-2 text-xs font-medium text-[#027564]">✓ {t('parseDone')}</p>
              )}
              {fillState === 'fail' && (
                <p className="mt-2 text-xs font-medium text-red-600">{t('parseFail')}</p>
              )}
            </div>

            {/* Personal info */}
            <div>
              <h3 className="font-alt text-[15px] font-semibold text-zinc-950">{t('personalInfo')}</h3>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="row-span-2">
                  <label className={labelClass}>{t('photo')}</label>
                  <button
                    type="button"
                    onClick={() => photoInput.current?.click()}
                    className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-none border-2 border-dashed border-zinc-300 bg-zinc-50 text-zinc-400 transition hover:border-[#027564] hover:text-[#027564]"
                  >
                    {data.basics.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={data.basics.photoUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2Z" />
                        <circle cx="12" cy="13" r="4" />
                      </svg>
                    )}
                  </button>
                  <input
                    ref={photoInput}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && onPhoto(e.target.files[0])}
                  />
                </div>
                <div>
                  <label className={labelClass}>{t('firstName')}</label>
                  <input className={inputClass} value={data.basics.firstName} onChange={(e) => updateBasics({firstName: e.target.value})} />
                </div>
                <div className="col-start-2">
                  <label className={labelClass}>{t('lastName')}</label>
                  <input className={inputClass} value={data.basics.lastName} onChange={(e) => updateBasics({lastName: e.target.value})} />
                </div>
                <div className="col-span-2">
                  <div className="flex items-center justify-between">
                    <label className={labelClass}>{t('wantedJob')}</label>
                    <label className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                      <input
                        type="checkbox"
                        checked={data.basics.useHeadlineAsTitle}
                        onChange={(e) => updateBasics({useHeadlineAsTitle: e.target.checked})}
                        className="h-3.5 w-3.5 accent-[#027564]"
                      />
                      {t('useAsTitle')}
                    </label>
                  </div>
                  <input
                    className={inputClass}
                    value={data.basics.headline}
                    placeholder="Product Designer"
                    onChange={(e) => updateBasics({headline: e.target.value})}
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {titleSuggestions(data.basics.headline)
                      .filter((title) => title !== data.basics.headline)
                      .map((title) => (
                        <button key={title} type="button" onClick={() => updateBasics({headline: title})} className={chipClass}>
                          {title}
                        </button>
                      ))}
                  </div>
                </div>
                <div>
                  <label className={labelClass}>{t('email')}</label>
                  <input className={inputClass} type="email" value={data.basics.email} onChange={(e) => updateBasics({email: e.target.value})} />
                </div>
                <div>
                  <label className={labelClass}>{t('phone')}</label>
                  <input className={inputClass} value={data.basics.phone} onChange={(e) => updateBasics({phone: e.target.value})} />
                </div>
                <div className="col-span-2">
                  <label className={labelClass}>{t('address')}</label>
                  <input className={inputClass} value={data.basics.address} onChange={(e) => updateBasics({address: e.target.value})} />
                </div>
                <div>
                  <label className={labelClass}>{t('postalCode')}</label>
                  <input className={inputClass} value={data.basics.postalCode} onChange={(e) => updateBasics({postalCode: e.target.value})} />
                </div>
                <div>
                  <label className={labelClass}>{t('city')}</label>
                  <input className={inputClass} value={data.basics.location} onChange={(e) => updateBasics({location: e.target.value})} />
                </div>
                <div className="col-span-2">
                  <label className={labelClass}>{t('country')}</label>
                  <input className={inputClass} value={data.basics.country} onChange={(e) => updateBasics({country: e.target.value})} />
                </div>
                {OPTIONAL_FIELDS.filter((f) => extras.has(f) || data.basics[f]).map((f) => (
                  <div key={f}>
                    <label className={labelClass}>{t(f)}</label>
                    <input className={inputClass} value={data.basics[f]} onChange={(e) => updateBasics({[f]: e.target.value} as Partial<CvData['basics']>)} />
                  </div>
                ))}
                {missingExtras.length > 0 && (
                  <div className="col-span-2 flex flex-wrap gap-1.5">
                    {missingExtras.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setExtras((s) => new Set(s).add(f))}
                        className="rounded-none border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-[#027564] hover:text-[#027564]"
                      >
                        + {t(f)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      case 'summary':
        return (
          <div className="space-y-4">
            <AiAssist mode="summary" data={data} onInsert={(text) => update({summary: text})} />
            <SmartTextarea
              minH="min-h-28"
              value={data.summary}
              onChange={(v) => update({summary: v})}
              placeholder={t('summaryHint')}
              labels={{bullet: t('toolBullet'), dash: t('toolDash'), metric: t('toolMetric'), verbs: t('toolVerbs'), ai: t('aiSuggest')}}
            />
            <div>
              <p className={labelClass}>{t('useStarter')}</p>
              <div className="mt-2 space-y-2">
                {SUMMARY_STARTERS.map((s) => {
                  const filled = applyStarter(s, data.basics.headline);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => update({summary: filled})}
                      className="block w-full rounded-none border border-dashed border-zinc-300 bg-zinc-50 p-3 text-start text-xs leading-5 text-zinc-600 transition hover:border-[#027564] hover:bg-[#027564]/5 hover:text-zinc-900"
                    >
                      {filled}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      case 'experience':
        return (
          <div className="space-y-4">
            {data.experience.map((job, i) => (
              <DndEntryCard
                key={i}
                i={i}
                len={data.experience.length}
                dragging={drag?.zone === 'exp' && drag.i === i}
                dropTarget={dropAt === i && drag?.zone === 'exp'}
                labels={{entry: t('entryN', {n: i + 1}), up: t('moveUp'), down: t('moveDown'), hint: t('dragHint')}}
                onGripStart={(e) => dndStart('exp', i, e)}
                onGripEnd={dndEnd}
                onOver={(e) => dndOver('exp', i, e)}
                onLeave={() => dndLeave(i)}
                onDrop={(e) => dndDrop('exp', i, (f, to) => update({experience: moveItem(data.experience, f, to)}), e)}
                onMove={(to) => update({experience: moveItem(data.experience, i, to)})}
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>{t('role')}</label>
                    <input className={inputClass} value={job.role} onChange={(e) => updateExperience(i, {role: e.target.value})} />
                  </div>
                  <div>
                    <label className={labelClass}>{t('company')}</label>
                    <input className={inputClass} value={job.company} onChange={(e) => updateExperience(i, {company: e.target.value})} />
                  </div>
                  <div>
                    <label className={labelClass}>{t('start')}</label>
                    <input className={inputClass} value={job.start} onChange={(e) => updateExperience(i, {start: e.target.value})} placeholder="2022" />
                  </div>
                  <div>
                    <label className={labelClass}>{t('end')}</label>
                    <input className={inputClass} value={job.end} disabled={job.current} onChange={(e) => updateExperience(i, {end: e.target.value})} placeholder={job.current ? t('present') : '2024'} />
                  </div>
                </div>
                <label className="mt-3 flex items-center gap-2 text-xs text-zinc-500">
                  <input
                    type="checkbox"
                    checked={job.current}
                    onChange={(e) => updateExperience(i, {current: e.target.checked})}
                    className="h-3.5 w-3.5 accent-[#027564]"
                  />
                  {t('current')}
                </label>
                <div className="mt-3">
                  <label className={labelClass}>{t('bullets')}</label>
                  <SmartTextarea
                    value={job.bullets.join('\n')}
                    onChange={(v) => updateExperience(i, {bullets: v.split('\n')})}
                    labels={{bullet: t('toolBullet'), dash: t('toolDash'), metric: t('toolMetric'), verbs: t('toolVerbs'), ai: t('aiSuggest')}}
                    aiCards={suggestBullets(job.role || data.basics.headline).map((b) => ({title: b, insert: `${b}\n`}))}
                  />
                  <div className="mt-2">
                    <AiAssist
                      mode="bullet"
                      data={data}
                      onInsert={(text) => updateExperience(i, {bullets: [...job.bullets.filter((x) => x.trim()), text]})}
                    />
                  </div>
                </div>
                <button
                  onClick={() => update({experience: data.experience.filter((_, j) => j !== i)})}
                  className="mt-3 text-xs text-zinc-400 transition-colors hover:text-red-600"
                >
                  {t('remove')}
                </button>
              </DndEntryCard>
            ))}
            <button
              onClick={() =>
                update({experience: [...data.experience, {company: '', role: '', start: '', end: '', current: false, bullets: []}]})
              }
              className="w-full rounded-none border border-dashed border-zinc-300 px-3 py-2.5 text-xs font-ui font-bold uppercase tracking-[0.1em] text-zinc-500 transition hover:border-[#027564] hover:text-[#027564]"
            >
              + {t('addExperience')}
            </button>
          </div>
        );
      case 'education':
        return (
          <div className="space-y-4">
            {data.education.map((ed, i) => (
              <DndEntryCard
                key={i}
                i={i}
                len={data.education.length}
                dragging={drag?.zone === 'edu' && drag.i === i}
                dropTarget={dropAt === i && drag?.zone === 'edu'}
                labels={{entry: t('entryN', {n: i + 1}), up: t('moveUp'), down: t('moveDown'), hint: t('dragHint')}}
                onGripStart={(e) => dndStart('edu', i, e)}
                onGripEnd={dndEnd}
                onOver={(e) => dndOver('edu', i, e)}
                onLeave={() => dndLeave(i)}
                onDrop={(e) => dndDrop('edu', i, (f, to) => update({education: moveItem(data.education, f, to)}), e)}
                onMove={(to) => update({education: moveItem(data.education, i, to)})}
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>{t('degree')}</label>
                    <input className={inputClass} value={ed.degree} onChange={(e) => updateEducation(i, {degree: e.target.value})} />
                  </div>
                  <div>
                    <label className={labelClass}>{t('school')}</label>
                    <input className={inputClass} value={ed.school} onChange={(e) => updateEducation(i, {school: e.target.value})} />
                  </div>
                  <div>
                    <label className={labelClass}>{t('start')}</label>
                    <input className={inputClass} value={ed.start} onChange={(e) => updateEducation(i, {start: e.target.value})} />
                  </div>
                  <div>
                    <label className={labelClass}>{t('end')}</label>
                    <input className={inputClass} value={ed.end} onChange={(e) => updateEducation(i, {end: e.target.value})} />
                  </div>
                </div>
                <button
                  onClick={() => update({education: data.education.filter((_, j) => j !== i)})}
                  className="mt-3 text-xs text-zinc-400 transition-colors hover:text-red-600"
                >
                  {t('remove')}
                </button>
              </DndEntryCard>
            ))}
            <button
              onClick={() => update({education: [...data.education, {school: '', degree: '', start: '', end: ''}]})}
              className="w-full rounded-none border border-dashed border-zinc-300 px-3 py-2.5 text-xs font-ui font-bold uppercase tracking-[0.1em] text-zinc-500 transition hover:border-[#027564] hover:text-[#027564]"
            >
              + {t('addEducation')}
            </button>
          </div>
        );
      case 'skills': {
        const suggestions = suggestSkills(data.basics.headline, data.skills);
        return (
          <div className="space-y-4">
            <textarea
              className={`${inputClass} min-h-16 resize-y`}
              value={data.skills.join(', ')}
              onChange={(e) => update({skills: e.target.value.split(',').map((s) => s.trim()).filter(Boolean)})}
              placeholder={t('skillsHint')}
            />
            {suggestions.length > 0 && (
              <div>
                <p className={labelClass}>{t('suggestedForYou')}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {suggestions.map((s) => (
                    <button key={s} type="button" onClick={() => update({skills: [...data.skills, s]})} className={chipClass}>
                      + {s}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-[11px] text-zinc-400">{t('tapToAdd')}</p>
              </div>
            )}
          </div>
        );
      }
      case 'arrange': {
        const order = resolveSectionOrder(data.layout.sectionOrder);
        const reorderSec = (from: number, to: number) =>
          update({layout: {...data.layout, sectionOrder: moveItem(order, from, to)}});
        const secMeta: Record<CvSectionKey, {glyph: string; count: number}> = {
          summary: {glyph: '¶', count: data.summary.trim() ? 1 : 0},
          experience: {glyph: '▣', count: data.experience.length},
          education: {glyph: '◇', count: data.education.length},
          skills: {glyph: '✦', count: data.skills.length},
        };
        const secLabel: Record<CvSectionKey, string> = {
          summary: t('secSummary'),
          experience: t('secExperience'),
          education: t('secEducation'),
          skills: t('secSkills'),
        };
        return (
          <div className="space-y-4">
            <div>
              <h3 className="font-alt text-lg font-semibold tracking-tight text-zinc-950">
                {t('arrangeTitle')}
              </h3>
              <p className="mt-1 text-xs leading-5 text-zinc-500">{t('arrangeHint')}</p>
            </div>
            <div className="space-y-2">
              {order.map((key, i) => (
                <DndSectionTile
                  key={key}
                  i={i}
                  len={order.length}
                  glyph={secMeta[key].glyph}
                  label={secLabel[key]}
                  count={secMeta[key].count ? t('secItems', {n: secMeta[key].count}) : t('secEmpty')}
                  dragging={drag?.zone === 'sec' && drag.i === i}
                  dropTarget={dropAt === i && drag?.zone === 'sec'}
                  labels={{up: t('moveUp'), down: t('moveDown'), hint: t('dragHint')}}
                  onGripStart={(e) => dndStart('sec', i, e)}
                  onGripEnd={dndEnd}
                  onOver={(e) => dndOver('sec', i, e)}
                  onLeave={() => dndLeave(i)}
                  onDrop={(e) => dndDrop('sec', i, reorderSec, e)}
                  onMove={(to) => reorderSec(i, to)}
                />
              ))}
            </div>
            <p className="flex items-center gap-2 text-[11px] font-medium text-zinc-400">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
              </svg>
              {t('arrangeNote')}
            </p>
          </div>
        );
      }
      case 'review':
        if (!report) return null;
        return (
          <div className="space-y-4">
            <div className="rounded-none border border-zinc-200 bg-white p-5 text-center">
              <div className={`font-display text-5xl ${report.score >= 75 ? 'text-[#027564]' : report.score >= 45 ? 'text-amber-600' : 'text-red-600'}`}>
                {report.score}
              </div>
              <div className="mt-1 font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-500">
                {t('atsTitle')} — {scoreLabel}
              </div>
              <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-zinc-400">{t('atsHint')}</p>
              <div className="mx-auto mt-3 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-zinc-100">
                <div
                  className={`h-full transition-all duration-500 ${report.score >= 75 ? 'bg-[#027564]' : report.score >= 45 ? 'bg-amber-500' : 'bg-red-500'}`}
                  style={{width: `${report.score}%`}}
                />
              </div>
            </div>
            <ul className="space-y-1.5">
              {report.checks.map((c) => (
                <li key={c.id} className="flex items-center gap-2.5 text-sm">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      c.ok ? 'bg-[#027564] text-white' : 'bg-zinc-200 text-zinc-500'
                    }`}
                  >
                    {c.ok ? '✓' : '·'}
                  </span>
                  <span className={c.ok ? 'text-zinc-600' : 'text-zinc-400'}>{t(`check_${c.id}`)}</span>
                  {!c.ok && (
                    <button
                      type="button"
                      onClick={() => setStage(c.stage as Stage)}
                      className="ms-auto shrink-0 font-ui text-[10px] font-bold uppercase tracking-[0.08em] text-[#027564] hover:underline"
                    >
                      {t('fixIn')} →
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
    }
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      {/* Dark chrome bar — like the reference */}
      <header className="flex h-12 shrink-0 items-center justify-between bg-zinc-950 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={() => router.push('/app')}
            className="flex h-7 w-7 items-center justify-center rounded-none text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Back"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5m0 0 7 7m-7-7 7-7" />
            </svg>
          </button>
          <input
            value={cvTitle}
            onChange={(e) => {
              setCvTitle(e.target.value);
              scheduleSave(data, e.target.value);
            }}
            placeholder={t('untitled')}
            className="w-52 rounded-none bg-transparent px-2 py-1 text-sm font-medium text-white outline-none transition placeholder:text-zinc-500 hover:bg-white/5 focus:bg-white/10"
          />
          {saveState !== 'idle' && (
            <span className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-ui text-[10px] font-bold uppercase tracking-wide text-zinc-300 sm:flex">
              {saveState === 'saving' ? (
                <>
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
                  {t('saving')}
                </>
              ) : (
                <>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  {t('saved')}
                </>
              )}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStage('review')}
            className={`ms-1 flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 font-ui text-[11px] font-bold transition hover:border-white/40 ${scoreTone}`}
            title={t('atsTitle')}
          >
            ATS {report.score}
          </button>
          <Link
            href={`/app/cv/${cvId}/view`}
            className="ms-1 flex h-8 w-8 items-center justify-center rounded-none border border-white/15 text-zinc-300 transition hover:bg-white/10"
            aria-label={t('fullView')}
            title={t('fullView')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
          </Link>
          <LanguageSwitcher dark />
          <div className="relative ms-2">
            <button
              type="button"
              onClick={() => setExportOpen((o) => !o)}
              className="flex items-center gap-2 rounded-none bg-[#ffd900] px-4 py-1.5 font-ui text-xs font-bold uppercase tracking-[0.08em] text-zinc-950 transition hover:bg-[#e6c400]"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
              </svg>
              {t('download')} ▾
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
                <div className="absolute end-0 top-full z-20 mt-1.5 w-48 rounded-none border border-zinc-200 bg-white p-1.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)]">
                  {[
                    {label: t('exportPdf'), hint: 'PDF', run: () => window.print()},
                    {label: t('exportDoc'), hint: 'DOC', run: () => exportCvDoc(data, cvTitle || 'cv')},
                    {label: t('exportTex'), hint: 'TEX', run: () => exportCvTex(data, cvTitle || 'cv')},
                    {label: t('exportTxt'), hint: 'TXT', run: () => exportCvTxt(data, cvTitle || 'cv')},
                  ].map((opt) => (
                    <button
                      key={opt.hint}
                      type="button"
                      onClick={() => {
                        opt.run();
                        setExportOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-none px-3 py-2 text-start text-xs font-medium text-zinc-700 transition hover:bg-zinc-950 hover:text-[#ffd900]"
                    >
                      {opt.label}
                      <span className="font-mono text-[9px] font-bold text-zinc-400">{opt.hint}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Tool strip — quick actions over the work zone (Rezi-style) */}
      <div className="flex h-11 shrink-0 items-center gap-0.5 overflow-x-auto border-b border-zinc-200 bg-white px-2.5">
        <TbBtn
          label={t('tbFixMistakes')}
          badge={issueCount}
          badgeClass={issueCount ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-[#027564]'}
          on={mistakesOpen}
          onClick={() => setMistakesOpen(true)}
          icon={
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.7 2.7-2-2 2.7-2.7Z" />
            </svg>
          }
        />
        <TbBtn
          label={t('tbCheckTailor')}
          badge={`${report.score}%`}
          badgeClass={report.score >= 75 ? 'bg-emerald-100 text-[#027564]' : report.score >= 45 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'}
          onClick={() => setStage('review')}
          icon={
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="0.5" fill="currentColor" />
            </svg>
          }
        />
        <TbBtn
          label={t('tbRearrange')}
          onClick={() => setStage('arrange')}
          icon={
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01" />
            </svg>
          }
        />
        <TbBtn
          label={t('tbTemplates')}
          on={pickerOpen}
          onClick={() => { setPickerOpen(true); setDesignOpen(false); }}
          icon={
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="18" rx="1" /><rect x="14" y="3" width="7" height="8" rx="1" /><rect x="14" y="15" width="7" height="6" rx="1" />
            </svg>
          }
        />
        <TbBtn
          label={t('tbDesign')}
          on={designOpen}
          onClick={() => { setDesignOpen(true); setPickerOpen(false); }}
          icon={
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3a9 9 0 1 0 9 9c0-1.5-1-2.5-2.5-2.5H16a2.5 2.5 0 0 1-2.5-2.5V5.5C13.5 4 12.8 3 12 3Z" />
              <circle cx="7.5" cy="11.5" r="1.2" fill="currentColor" /><circle cx="10" cy="7.5" r="1.2" fill="currentColor" /><circle cx="15" cy="15" r="1.2" fill="currentColor" />
            </svg>
          }
        />
        <TbBtn
          label={t('tbAssistant')}
          on={assistantOpen}
          onClick={() => setAssistantOpen((o) => !o)}
          icon={
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
              <path d="m12 3 1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3Z" />
            </svg>
          }
        />
        <div className="ms-auto flex shrink-0 items-center gap-0.5 ps-2">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30"
            aria-label={t('undo')}
            title={t('undo')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 7v6h6M3 13a9 9 0 1 0 3-7.7L3 7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30"
            aria-label={t('redo')}
            title={t('redo')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 7v6h-6m6 0a9 9 0 1 1-3-7.7L21 7" />
            </svg>
          </button>
          {cvObject && (
            <ToolMenu
              label={t('history')}
              icon={
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" />
                  <path d="M12 7v5l3.5 2" />
                </svg>
              }
            >
              {() => (
                <VersionHistory
                  className="CVVersion"
                  parent={cvObject}
                  parentField="cv"
                  labels={{empty: t('histEmpty'), restore: t('histRestore'), exportV: t('histExport'), restored: t('histRestored')}}
                  onRestore={(snapshot) => {
                    const restored = normalizeCvData(snapshot as CvData, template);
                    update(restored);
                  }}
                  onExport={(snapshot, v) => {
                    exportCvDoc(normalizeCvData(snapshot as CvData, template), `${cvTitle || 'cv'}-v${v}`);
                  }}
                />
              )}
            </ToolMenu>
          )}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Stage rail — brown icon rail, matches the app header */}
        <nav className="hidden w-[76px] shrink-0 flex-col gap-1 border-e border-white/10 bg-[#2b1f13] py-4 md:flex">
          {STAGES.map((s) => {
            const active = s === stage;
            const done = stageCompletion(data, s) >= 1;
            return (
              <button
                key={s}
                onClick={() => setStage(s)}
                title={t(`stage${s[0].toUpperCase()}${s.slice(1)}`)}
                className={`group relative mx-2 flex flex-col items-center gap-1.5 rounded-none px-1 py-3 transition-colors ${
                  active ? 'bg-[#ffd900] text-zinc-950' : 'text-white/55 hover:bg-white/10 hover:text-white'
                }`}
              >
                {active && <span className="absolute inset-y-0 start-0 w-[3px] bg-[#027564]" />}
                <span className="relative">
                  {STAGE_ICONS[s]}
                  {done && (
                    <span className="absolute -end-1.5 -top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#027564] text-[8px] font-bold text-white">
                      ✓
                    </span>
                  )}
                </span>
                <span className={`w-full truncate text-center text-[9px] font-bold uppercase leading-none tracking-wide ${active ? 'text-zinc-950' : 'text-white/50 group-hover:text-white/80'}`}>
                  {t(`stage${s[0].toUpperCase()}${s.slice(1)}`)}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Form column — brown work zone */}
        <div className="flex w-full flex-col overflow-hidden bg-[#3a2a1c] md:w-[46%]">
          {assistantOpen ? (
            <div className="flex flex-1 flex-col overflow-hidden">
              <div className="flex flex-1 flex-col overflow-y-auto p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ffd900] text-zinc-950">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="m12 3 1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3Z" />
                    </svg>
                  </span>
                  <div>
                    <h2 className="font-alt text-lg font-semibold text-white">{t('assistHi')}</h2>
                    <p className="text-[13px] font-semibold text-white/75">{t('assistNext')}</p>
                  </div>
                </div>
                <div className="mt-5 space-y-2.5">
                  {[
                    {label: t('assistSug1'), act: () => { setAssistantOpen(false); setStage('review'); }},
                    {label: t('assistSug2'), act: () => router.push('/app/ats-check')},
                    {label: t('assistSug3'), act: () => router.push('/app/cover-letter')},
                    {label: t('assistSug4'), act: () => router.push(`/app/cv/${cvId}/view`)},
                  ].map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={s.act}
                      className="w-full rounded-full border border-white/25 px-4 py-2.5 text-start text-[13px] font-medium text-white/90 transition hover:border-[#ffd900] hover:bg-white/10 hover:text-white"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="shrink-0 border-t border-white/10 p-4">
                <p className="mb-2 text-[11px] text-white/45">{t('assistAskHint')}</p>
                <div className="flex items-end gap-2 rounded-2xl border border-white/15 bg-white/10 p-2">
                  <textarea
                    rows={2}
                    value={assistText}
                    onChange={(e) => setAssistText(e.target.value)}
                    placeholder={t('assistAsk')}
                    className="flex-1 resize-none bg-transparent px-2 py-1 text-sm text-white outline-none placeholder:text-white/40"
                  />
                  <button
                    type="button"
                    disabled={!assistText.trim()}
                    onClick={() => {
                      setPrompt(assistText.trim());
                      setAssistText('');
                      setAssistantOpen(false);
                      setStage('contact');
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ffd900] text-zinc-950 transition hover:bg-[#e6c400] disabled:opacity-40"
                    aria-label={t('assistSend')}
                    title={t('assistSend')}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 19V5m0 0-6 6m6-6 6 6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ) : (
          <>
          {/* Mobile stage chips — replaces the icon rail under md */}
          <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-white/10 px-4 py-2.5 md:hidden">
            {STAGES.map((s) => (
              <button
                key={s}
                onClick={() => setStage(s)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 font-ui text-[10px] font-bold uppercase tracking-wide transition ${
                  s === stage ? 'bg-[#ffd900] text-zinc-950' : 'bg-white/10 text-white/60 hover:text-white'
                }`}
              >
                {STAGE_ICONS[s]}
                {t(`stage${s[0].toUpperCase()}${s.slice(1)}`)}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-alt text-xl font-semibold text-white">
                {t(`stage${stage[0].toUpperCase()}${stage.slice(1)}`)}
              </h2>
              <span className="font-ui text-[10px] font-bold uppercase tracking-[0.12em] text-white/50">
                {t('stepOf', {n: stageIdx + 1, total: STAGES.length})}
              </span>
            </div>
            <section className="rounded-none border-2 border-zinc-950 bg-white p-5 shadow-[0_18px_40px_-18px_rgba(24,24,27,0.45)]">{stagePane(stage)}</section>
            <div className="h-4" />
          </div>
          <div className="flex shrink-0 items-center justify-between border-t border-white/15 bg-[#3a2a1c] px-6 py-3">
            <button
              onClick={() => setStage(STAGES[Math.max(0, stageIdx - 1)])}
              disabled={stageIdx === 0}
              className="font-ui text-xs font-bold uppercase tracking-[0.1em] text-white/60 transition hover:text-white disabled:opacity-30"
            >
              ← {t('prev')}
            </button>
            {stageIdx < STAGES.length - 1 ? (
              <button
                onClick={() => setStage(STAGES[stageIdx + 1])}
                className="rounded-none bg-zinc-950 px-6 py-2.5 font-ui text-xs font-bold uppercase tracking-[0.12em] text-[#ffd900] transition hover:bg-zinc-800"
              >
                {t('next')} →
              </button>
            ) : (
              <button
                onClick={() => router.push(`/app/cv/${cvId}/view`)}
                className="rounded-none bg-[#027564] px-6 py-2.5 font-ui text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#015c4f]"
              >
                {t('finish')} ✓
              </button>
            )}
          </div>
          </>
          )}
        </div>

        {/* Preview column + bottom toolbar */}
        <div className="relative hidden flex-1 flex-col overflow-hidden border-s border-zinc-200 bg-zinc-100 lg:flex">
          <div className="flex flex-1 overflow-hidden">
            {latexMode && (
              <div className="flex w-[46%] shrink-0 flex-col border-e border-zinc-950 bg-zinc-950">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#ffd900]">{t('latexView')}</span>
                  <span className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(buildCvTex(data))}
                      className="rounded px-2 py-1 font-mono text-[10px] font-bold uppercase text-zinc-400 transition hover:bg-white/10 hover:text-white"
                    >
                      {t('latexCopy')}
                    </button>
                    <button
                      type="button"
                      onClick={() => exportCvTex(data, cvTitle || 'cv')}
                      className="rounded px-2 py-1 font-mono text-[10px] font-bold uppercase text-zinc-400 transition hover:bg-white/10 hover:text-[#ffd900]"
                    >
                      .tex ↓
                    </button>
                  </span>
                </div>
                <pre className="flex-1 overflow-auto p-4 font-mono text-[11px] leading-5 text-zinc-300 whitespace-pre-wrap break-all">
                  {texSource}
                </pre>
                <p className="border-t border-white/10 px-4 py-2 text-[10px] text-zinc-500">{t('latexHint')}</p>
              </div>
            )}
            <div className="group/preview relative flex-1 overflow-y-auto p-8" id="cv-print-area">
              {/* Smart-paste hint — appears while hovering the document */}
              <div className="pointer-events-none sticky top-0 z-10 flex h-0 justify-end overflow-visible">
                <span className="flex items-center gap-1.5 rounded-full border border-zinc-950 bg-[#ffd900] px-3 py-1 font-ui text-[10px] font-bold uppercase tracking-[0.1em] text-zinc-950 opacity-0 shadow-md transition-opacity duration-200 group-hover/preview:opacity-100">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="m12 3 1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2L12 3Z" />
                  </svg>
                  {t('pasteHint')}
                </span>
              </div>
              {pasteNote && (
                <div className="pointer-events-none fixed bottom-16 left-1/2 z-30 -translate-x-1/2 rounded-full bg-zinc-950 px-4 py-2 font-ui text-xs font-bold text-[#ffd900] shadow-xl">
                  ✓ {t('pasteDone')}
                </div>
              )}
              <div className={`mx-auto ${zoomed || latexMode ? 'max-w-[720px]' : 'max-w-[560px]'} transition-all`}>
                <CvDocument data={data} variant={template} onSectionClick={(key) => setStage(key as Stage)} />
              </div>
            </div>
            {/* Right icon rail — quick doc actions */}
            <div className="flex w-11 shrink-0 flex-col items-center gap-1 border-s border-zinc-200 bg-white py-3">
              <Link
                href={`/app/cv/${cvId}/view`}
                title={t('fullView')}
                aria-label={t('fullView')}
                className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
                </svg>
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                title={t('download')}
                aria-label={t('download')}
                className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/app/cv/${cvId}/view`);
                  setLinkCopied(true);
                  setTimeout(() => setLinkCopied(false), 1600);
                }}
                title={linkCopied ? t('linkCopied') : t('copyLink')}
                aria-label={t('copyLink')}
                className={`flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-zinc-100 ${linkCopied ? 'text-[#027564]' : 'text-zinc-500 hover:text-zinc-950'}`}
              >
                {linkCopied ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                onClick={() => setLatexMode((m) => !m)}
                title={t('latexView')}
                aria-label={t('latexView')}
                className={`flex h-8 w-8 items-center justify-center rounded-full font-mono text-[11px] font-bold transition hover:bg-zinc-100 ${
                  latexMode ? 'bg-zinc-950 text-[#ffd900]' : 'text-zinc-500 hover:text-zinc-950'
                }`}
              >
                {'{ }'}
              </button>
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                title={t('expand')}
                aria-label={t('expand')}
                className={`flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-zinc-100 ${
                  zoomed ? 'bg-zinc-950 text-[#ffd900]' : 'text-zinc-500 hover:text-zinc-950'
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                </svg>
              </button>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 border-t border-zinc-200 bg-white px-3 py-2">
            <ToolMenu
              label={t('models')}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="3" width="7" height="18" rx="1" /><rect x="14" y="3" width="7" height="8" rx="1" /><rect x="14" y="15" width="7" height="6" rx="1" />
                </svg>
              }
            >
              {(close) =>
                CV_TEMPLATES.map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    onClick={() => { update({layout: {...data.layout, template: tp}}); close(); }}
                    className={`block w-full rounded-none px-3 py-1.5 text-start text-xs capitalize transition hover:bg-zinc-100 ${template === tp ? 'font-bold text-[#027564]' : 'text-zinc-600'}`}
                  >
                    {tp}
                  </button>
                ))
              }
            </ToolMenu>
            <ToolMenu
              label={FONT_OPTIONS.find((f) => f.id === data.layout.font)?.label ?? 'Font'}
              icon={<span className="font-alt text-[11px]">Aa</span>}
            >
              {(close) =>
                FONT_OPTIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => { update({layout: {...data.layout, font: f.id}}); close(); }}
                    className={`block w-full rounded-none px-3 py-1.5 text-start text-xs transition hover:bg-zinc-100 ${data.layout.font === f.id ? 'font-bold text-[#027564]' : 'text-zinc-600'}`}
                  >
                    {f.label}
                  </button>
                ))
              }
            </ToolMenu>
            <ToolMenu
              label={t('fsize')}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19V7M4 13h7M11 19V7M15 19l3.5-8 3.5 8M16.4 15.5h4.2" />
                </svg>
              }
            >
              {(close) =>
                SIZE_OPTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => { update({layout: {...data.layout, fontSize: s}}); close(); }}
                    className={`block w-full rounded-none px-3 py-1.5 text-start text-xs capitalize transition hover:bg-zinc-100 ${data.layout.fontSize === s ? 'font-bold text-[#027564]' : 'text-zinc-600'}`}
                  >
                    {s === 'medium' ? t('normalS') : s === 'small' ? t('fsSmall') : t('fsLarge')}
                  </button>
                ))
              }
            </ToolMenu>
            <ToolMenu label={t('spacing')}>
              {(close) =>
                SPACING_OPTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => { update({layout: {...data.layout, spacing: s}}); close(); }}
                    className={`block w-full rounded-none px-3 py-1.5 text-start text-xs capitalize transition hover:bg-zinc-100 ${data.layout.spacing === s ? 'font-bold text-[#027564]' : 'text-zinc-600'}`}
                  >
                    {s === 'normal' ? t('normalS') : s === 'compact' ? t('compact') : t('roomy')}
                  </button>
                ))
              }
            </ToolMenu>
            <ToolMenu label={t('layoutOpt')}>
              {(close) =>
                PAD_OPTIONS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => { update({layout: {...data.layout, padding: p}}); close(); }}
                    className={`block w-full rounded-none px-3 py-1.5 text-start text-xs capitalize transition hover:bg-zinc-100 ${data.layout.padding === p ? 'font-bold text-[#027564]' : 'text-zinc-600'}`}
                  >
                    {p === 'standard' ? t('normalS') : p === 'compact' ? t('compact') : t('roomy')}
                  </button>
                ))
              }
            </ToolMenu>
            <ToolMenu label={t('colors')}>
              {(close) => (
                <div className="p-1.5">
                  <div className="grid grid-cols-6 gap-1.5">
                    {ACCENTS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => { update({layout: {...data.layout, accent: c}}); close(); }}
                        className={`h-6 w-6 rounded-full border-2 transition ${data.layout.accent === c ? 'border-zinc-950 scale-110' : 'border-transparent'}`}
                        style={{backgroundColor: c}}
                        aria-label={c}
                      />
                    ))}
                  </div>
                  <label className="mt-2 flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100">
                    <input
                      type="color"
                      value={data.layout.accent}
                      onChange={(e) => update({layout: {...data.layout, accent: e.target.value}})}
                      className="h-5 w-8 cursor-pointer rounded border border-zinc-200 bg-white p-0.5"
                    />
                    {t('customColor')}
                  </label>
                </div>
              )}
            </ToolMenu>
          </div>
        </div>
      </div>

      {/* Slide-in panels — template picker & design options */}
      {pickerOpen && (
        <TemplatePicker
          value={template}
          onPick={(tp) => update({layout: {...data.layout, template: tp}})}
          onDone={() => setPickerOpen(false)}
        />
      )}
      {designOpen && (
        <DesignPanel
          layout={data.layout}
          onChange={(patch) => update({layout: {...data.layout, ...patch}})}
          onClose={() => setDesignOpen(false)}
        />
      )}
      {mistakesOpen && (
        <FixMistakesPanel
          groups={issueGroups}
          applied={fixApplied}
          onJump={(s) => { setMistakesOpen(false); setAssistantOpen(false); setStage(s as Stage); }}
          onFix={(kind) => runFix([kind])}
          onFixAll={() => {
            const kinds = [...new Set(issueGroups.flatMap((g) => g.issues.map((i) => i.fix)).filter(Boolean))] as FixKind[];
            runFix(kinds);
          }}
          onClose={() => setMistakesOpen(false)}
        />
      )}
    </div>
  );
}
