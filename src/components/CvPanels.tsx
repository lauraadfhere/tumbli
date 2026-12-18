'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {
  CV_TEMPLATES, FONT_OPTIONS, SIZE_OPTIONS, SPACING_OPTIONS, PAD_OPTIONS, ACCENTS,
  type CvData, type CvTemplate,
} from '@/lib/cv';
import {countIssues, type IssueGroup, type FixKind} from '@/lib/ats';
import TemplateThumb from './TemplateThumb';

function SlidePanel({
  title,
  onClose,
  footer,
  children,
}: {
  title: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex w-full max-w-[340px] flex-col border-e border-zinc-200 bg-white shadow-[0_28px_70px_-24px_rgba(0,0,0,0.45)]">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-zinc-200 px-4">
          <span className="font-ui text-xs font-bold uppercase tracking-[0.1em] text-zinc-800">{title}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3.5">{children}</div>
        {footer && <div className="shrink-0 border-t border-zinc-200 p-3.5">{footer}</div>}
      </div>
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onClose}
        className="flex-1 cursor-default bg-zinc-950/45 backdrop-blur-[1px]"
      />
    </div>
  );
}

export function TemplatePicker({
  value,
  onPick,
  onDone,
}: {
  value: CvTemplate;
  onPick: (t: CvTemplate) => void;
  onDone: () => void;
}) {
  const t = useTranslations('Editor');
  return (
    <SlidePanel
      title={t('selectTemplate')}
      onClose={onDone}
      footer={
        <button
          type="button"
          onClick={onDone}
          className="w-full rounded-full bg-[#027564] py-3 font-ui text-xs font-bold uppercase tracking-[0.1em] text-white transition hover:bg-[#015c4f]"
        >
          {t('continueEditing')}
        </button>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        {CV_TEMPLATES.map((tp) => {
          const active = tp === value;
          return (
            <button
              key={tp}
              type="button"
              onClick={() => onPick(tp)}
              className={`group relative overflow-hidden rounded-xl border-2 bg-white text-start transition ${
                active ? 'border-[#ffd900] shadow-[0_10px_26px_-14px_rgba(0,0,0,0.4)]' : 'border-zinc-200 hover:border-zinc-400'
              }`}
            >
              <TemplateThumb variant={tp} />
              <span className="flex items-center justify-between px-2.5 py-2">
                <span className={`text-[11px] font-semibold ${active ? 'text-zinc-950' : 'text-zinc-600'}`}>
                  {t(`tpl_${tp}`)}
                </span>
                {active && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#ffd900] text-zinc-950">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </SlidePanel>
  );
}

export function DesignPanel({
  layout,
  onChange,
  onClose,
}: {
  layout: CvData['layout'];
  onChange: (patch: Partial<CvData['layout']>) => void;
  onClose: () => void;
}) {
  const t = useTranslations('Editor');
  const sec = 'mb-1.5 mt-5 block font-ui text-[10px] font-extrabold uppercase tracking-[0.14em] text-zinc-500 first:mt-0';
  const opt = (on: boolean) =>
    `block w-full rounded-lg px-3 py-2 text-start text-xs transition ${
      on ? 'bg-zinc-950 font-bold text-[#ffd900]' : 'font-medium text-zinc-600 hover:bg-zinc-100'
    }`;
  return (
    <SlidePanel title={t('designTitle')} onClose={onClose}>
      <span className={sec}>{t('secFont')}</span>
      <div className="grid grid-cols-2 gap-1">
        {FONT_OPTIONS.map((f) => (
          <button key={f.id} type="button" onClick={() => onChange({font: f.id})} className={opt(layout.font === f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      <span className={sec}>{t('fsize')}</span>
      <div className="grid grid-cols-3 gap-1">
        {SIZE_OPTIONS.map((s) => (
          <button key={s} type="button" onClick={() => onChange({fontSize: s})} className={opt(layout.fontSize === s)}>
            {s === 'medium' ? t('normalS') : s === 'small' ? t('fsSmall') : t('fsLarge')}
          </button>
        ))}
      </div>
      <span className={sec}>{t('spacing')}</span>
      <div className="grid grid-cols-3 gap-1">
        {SPACING_OPTIONS.map((s) => (
          <button key={s} type="button" onClick={() => onChange({spacing: s})} className={opt(layout.spacing === s)}>
            {s === 'normal' ? t('normalS') : s === 'compact' ? t('compact') : t('roomy')}
          </button>
        ))}
      </div>
      <span className={sec}>{t('layoutOpt')}</span>
      <div className="grid grid-cols-3 gap-1">
        {PAD_OPTIONS.map((p) => (
          <button key={p} type="button" onClick={() => onChange({padding: p})} className={opt(layout.padding === p)}>
            {p === 'standard' ? t('normalS') : p === 'compact' ? t('compact') : t('roomy')}
          </button>
        ))}
      </div>
      <span className={sec}>{t('colors')}</span>
      <div className="grid grid-cols-6 gap-1.5 px-1">
        {ACCENTS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onChange({accent: c})}
            className={`h-7 w-7 rounded-full border-2 transition ${layout.accent === c ? 'scale-110 border-zinc-950' : 'border-transparent hover:scale-105'}`}
            style={{backgroundColor: c}}
            aria-label={c}
          />
        ))}
      </div>
      <label className="mt-2.5 flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100">
        <input
          type="color"
          value={layout.accent}
          onChange={(e) => onChange({accent: e.target.value})}
          className="h-6 w-9 cursor-pointer rounded border border-zinc-200 bg-white p-0.5"
        />
        {t('customColor')}
      </label>
    </SlidePanel>
  );
}

export function FixMistakesPanel({
  groups,
  applied,
  onJump,
  onFix,
  onFixAll,
  onClose,
}: {
  groups: IssueGroup[];
  applied: number;
  onJump: (stage: string) => void;
  onFix: (kind: FixKind) => void;
  onFixAll: () => void;
  onClose: () => void;
}) {
  const t = useTranslations('Editor');
  const [open, setOpen] = useState<Set<string>>(new Set());
  const total = countIssues(groups);
  const fixable = new Set(groups.flatMap((g) => g.issues.map((i) => i.fix)).filter(Boolean));

  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <SlidePanel
      title={t('tbFixMistakes')}
      onClose={onClose}
      footer={
        fixable.size > 0 ? (
          <button
            type="button"
            onClick={onFixAll}
            className="w-full rounded-full bg-zinc-950 py-3 font-ui text-xs font-bold uppercase tracking-[0.1em] text-[#ffd900] transition hover:bg-zinc-800"
          >
            {t('fmAll')}
          </button>
        ) : undefined
      }
    >
      <div className="flex items-center gap-3 rounded-xl bg-red-50 p-3.5">
        <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-white text-center shadow-sm">
          <span className="text-base font-extrabold leading-none text-red-600">{total}</span>
          <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wide text-red-500">{t('fmBadge')}</span>
        </span>
        <div>
          <p className="text-[13px] font-bold text-zinc-900">{t('fmSub')}</p>
          <p className="mt-0.5 text-[11px] leading-4 text-zinc-500">{t('fmHint')}</p>
        </div>
      </div>
      {applied > 0 && (
        <p className="mt-2.5 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] font-bold text-[#027564]">
          ✓ {t('fmApplied', {n: applied})}
        </p>
      )}
      {total === 0 && (
        <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-5 text-center text-xs font-semibold text-[#027564]">
          {t('fmNone')}
        </p>
      )}
      <div className="mt-4 space-y-1">
        {groups.map((g) => {
          const expanded = open.has(g.id);
          return (
            <div key={g.id} className="overflow-hidden rounded-lg border border-zinc-100">
              <button
                type="button"
                onClick={() => toggle(g.id)}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-start transition hover:bg-zinc-50"
              >
                <span className="flex-1 text-[13px] font-semibold text-zinc-800">{t(`grp_${g.id}`)}</span>
                <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                  g.issues.some((i) => i.fix) ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'
                }`}>
                  {t('fmCount', {n: g.issues.length})}
                </span>
                <svg
                  width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
                  strokeLinecap="round" strokeLinejoin="round"
                  className={`text-zinc-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              {expanded && (
                <ul className="border-t border-zinc-100 bg-zinc-50/60 px-3 py-2">
                  {g.issues.map((issue, i) => (
                    <li key={`${issue.id}-${i}`} className="flex items-center gap-2 py-2">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-zinc-700">{t(`iss_${issue.id}`)}</span>
                        {issue.detail && (
                          <span className="block truncate text-[10px] text-zinc-400">{issue.detail}</span>
                        )}
                      </span>
                      {issue.fix && (
                        <button
                          type="button"
                          onClick={() => onFix(issue.fix as FixKind)}
                          className="shrink-0 rounded-full bg-[#ffd900] px-2.5 py-1 font-ui text-[9px] font-extrabold uppercase tracking-wide text-zinc-950 transition hover:bg-[#e6c400]"
                        >
                          {t('fmAuto')}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onJump(issue.stage)}
                        title={t('fmGo')}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-200 hover:text-zinc-800"
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12h14m0 0-6-6m6 6-6 6" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </SlidePanel>
  );
}
