import React from 'react';
import type {CvData, CvSectionKey, CvTemplate} from '@/lib/cv';
import {resolveSectionOrder} from '@/lib/cv';

function Line({w, tone = 'bg-zinc-200'}: {w: string; tone?: string}) {
  return <div className={`h-[6px] rounded-full ${tone}`} style={{width: w}} />;
}

export const FONT_STACK: Record<string, string> = {
  sans: 'var(--font-geist-sans), Arial, sans-serif',
  ui: 'var(--font-rund), Arial, sans-serif',
  serif: 'var(--font-zilla), Georgia, serif',
  instrument: 'var(--font-instrument-serif), Georgia, serif',
  arial: 'Arial, Helvetica, sans-serif',
  georgia: 'Georgia, "Times New Roman", serif',
  times: '"Times New Roman", Times, serif',
  trebuchet: '"Trebuchet MS", Verdana, sans-serif',
  mono: 'var(--font-geist-mono), "Courier New", monospace',
};

const SIZE_ZOOM: Record<string, string> = {small: '0.9', medium: '1', large: '1.12'};

const SPACING_CLASS: Record<string, string> = {
  compact: 'space-y-3',
  normal: 'space-y-4',
  roomy: 'space-y-6',
};

const PAD_CLASS: Record<string, string> = {compact: 'p-5', standard: 'p-6', roomy: 'p-8'};

export default function CvDocument({
  data,
  variant = 'classic',
  className = '',
  onSectionClick,
}: {
  data: CvData;
  variant?: CvTemplate;
  className?: string;
  /** When set, sections become click-to-edit (jump to that input stage). */
  onSectionClick?: (key: string) => void;
}) {
  const {basics, summary, experience, education, skills, layout} = data;
  const accent = layout.accent || '#18181b';
  const name = `${basics.firstName} ${basics.lastName}`.trim() || basics.fullName || 'Your Name';
  const initials =
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'CV';
  const title = basics.useHeadlineAsTitle ? basics.headline || 'Headline' : 'Curriculum vitae';
  const fontFamily = FONT_STACK[layout.font] ?? FONT_STACK.sans;
  const spacing = SPACING_CLASS[layout.spacing] ?? SPACING_CLASS.normal;
  const pad = PAD_CLASS[layout.padding] ?? PAD_CLASS.standard;
  const contactLine = [
    basics.email,
    basics.phone,
    [basics.address, basics.postalCode, basics.location, basics.country].filter(Boolean).join(', '),
  ]
    .filter(Boolean)
    .join('  ·  ');
  const extras = [basics.birthDate, basics.birthPlace, basics.drivingLicence, basics.sex]
    .filter(Boolean)
    .join('  ·  ');

  const photo = basics.photoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={basics.photoUrl} alt="" className="h-14 w-14 shrink-0 rounded object-cover" />
  ) : null;

  const header =
    variant === 'serif' ? (
      <div>
        <div className="text-[21px] font-bold leading-[1.08] tracking-tight text-zinc-950">
          {name}
        </div>
        <div className="mt-1.5 text-[9px] font-bold uppercase tracking-[0.24em] text-zinc-700">
          {title}
        </div>
        <div className="mt-3 flex items-center justify-between border-y border-zinc-300 py-2 text-[8.5px] text-zinc-600">
          <span className="truncate">{basics.email || 'email'}</span>
          <span>{basics.phone || 'phone'}</span>
          <span className="truncate underline underline-offset-2">
            {basics.linkedin || 'LinkedIn profile'}
          </span>
        </div>
        {extras && <div className="mt-1.5 text-[8px] text-zinc-400">{extras}</div>}
      </div>
    ) : variant === 'modern' ? (
      <div className="flex items-center gap-3 border-b-2 pb-3" style={{borderColor: accent}}>
        {photo ?? (
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
            style={{backgroundColor: accent}}
          >
            {initials}
          </div>
        )}
        <div className="min-w-0">
          <div className="truncate text-[15px] font-bold tracking-tight" style={{color: accent}}>
            {name}
          </div>
          <div className="text-[9px] font-medium uppercase tracking-[0.12em] text-zinc-500">
            {title}
          </div>
        </div>
      </div>
    ) : variant === 'minimal' ? (
      <div>
        <div className="flex items-center gap-3">
          {photo}
          <div>
            <div className="text-[19px] font-bold tracking-tight" style={{color: accent}}>
              {name}
            </div>
            <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.14em] text-zinc-500">
              {title}
            </div>
          </div>
        </div>
        <div className="mt-1.5 text-[8px] text-zinc-400">
          {contactLine || 'email · phone · location'}
          {extras && <div className="mt-0.5">{extras}</div>}
        </div>
      </div>
    ) : (
      <div className="text-center">
        {photo && <div className="mb-2 flex justify-center">{photo}</div>}
        <div className="text-[17px] font-bold tracking-tight" style={{color: accent}}>
          {name}
        </div>
        <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.14em] text-zinc-500">
          {title}
        </div>
        <div className="mt-1.5 text-[8px] text-zinc-400">
          {contactLine || 'email · phone · location'}
          {extras && <div className="mt-0.5">{extras}</div>}
        </div>
        <div className="mx-auto mt-3 h-px w-full bg-zinc-200" />
      </div>
    );

  const sections: Record<CvSectionKey, React.ReactNode> = {
    summary: summary ? (
      <section>
        <SectionLabel variant={variant} accent={accent}>
          Summary
        </SectionLabel>
        <p className="mt-1.5 text-[9px] leading-[1.6] text-zinc-600">{summary}</p>
      </section>
    ) : null,
    experience: (
      <section>
        <SectionLabel variant={variant} accent={accent}>
          Experience
        </SectionLabel>
        <div className="mt-1.5 space-y-2.5">
          {experience.length === 0 && (
            <div className="space-y-1.5">
              <Line w="55%" />
              <Line w="90%" />
              <Line w="80%" />
            </div>
          )}
          {experience.map((job, i) =>
            variant === 'serif' ? (
              <div key={i}>
                <div className="text-[8px] text-zinc-500">
                  {job.start} – {job.current ? 'Current' : job.end}
                </div>
                <div className="text-[10px] font-semibold text-zinc-800">
                  {job.role}
                  {job.company ? <span className="font-normal italic text-zinc-600">, {job.company}</span> : ''}
                </div>
                <ul className="mt-0.5 space-y-0.5">
                  {job.bullets.filter(Boolean).map((b, j) => (
                    <li key={j} className="flex gap-1.5 text-[8.5px] leading-[1.5] text-zinc-600">
                      <span className="mt-[3px] h-[3px] w-[3px] shrink-0 rounded-full bg-zinc-300" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div key={i}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[10px] font-semibold text-zinc-800">
                    {job.role}
                    {job.company ? ` — ${job.company}` : ''}
                  </span>
                  <span className="shrink-0 text-[8px] text-zinc-400">
                    {job.start}–{job.current ? 'Present' : job.end}
                  </span>
                </div>
                <ul className="mt-0.5 space-y-0.5">
                  {job.bullets.filter(Boolean).map((b, j) => (
                    <li key={j} className="flex gap-1.5 text-[8.5px] leading-[1.5] text-zinc-600">
                      <span className="mt-[3px] h-[3px] w-[3px] shrink-0 rounded-full bg-zinc-300" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ),
          )}
        </div>
      </section>
    ),
    education:
      education.length > 0 ? (
        <section>
          <SectionLabel variant={variant} accent={accent}>
            Education
          </SectionLabel>
          {education.map((ed, i) => (
            <div key={i} className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className="text-[10px] font-semibold text-zinc-800">
                {ed.degree}
                {ed.school ? ` — ${ed.school}` : ''}
              </span>
              <span className="shrink-0 text-[8px] text-zinc-400">
                {ed.start}–{ed.end}
              </span>
            </div>
          ))}
        </section>
      ) : null,
    skills:
      skills.length > 0 ? (
        <section>
          <SectionLabel variant={variant} accent={accent}>
            Skills
          </SectionLabel>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {skills.map((s, i) => (
              <span
                key={i}
                className="rounded-full bg-zinc-100 px-2 py-[2px] text-[8px] font-medium text-zinc-600"
              >
                {s}
              </span>
            ))}
          </div>
        </section>
      ) : null,
  };

  const clickWrap = (key: string, node: React.ReactNode) =>
    onSectionClick ? (
      <button
        type="button"
        key={key}
        onClick={() => onSectionClick(key)}
        title="Click to edit this section"
        className="group/sec relative block w-full cursor-pointer rounded-sm text-left transition hover:ring-2 hover:ring-[#027564]/60 hover:ring-offset-1"
      >
        {node}
        <span className="absolute -top-2 end-1.5 z-10 hidden h-5 w-5 items-center justify-center rounded-full bg-[#027564] text-white shadow-md group-hover/sec:flex print:hidden">
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          </svg>
        </span>
      </button>
    ) : (
      <React.Fragment key={key}>{node}</React.Fragment>
    );

  // 'onyx' — dark sidebar layout matching the bundled Word template
  if (variant === 'onyx') {
    const side = 'text-[8px] font-ui font-bold uppercase tracking-[0.18em] text-[#ffd900]';
    return (
      <div
        className={`flex w-full overflow-hidden rounded border border-zinc-200 bg-white text-left shadow-[0_24px_60px_-24px_rgba(0,0,0,0.25)] ${className}`}
        style={{fontFamily, zoom: SIZE_ZOOM[layout.fontSize] ?? '1'}}
      >
        {/* dark sidebar — name, contact, skills, education */}
        <aside className="w-[34%] shrink-0 bg-zinc-950 p-4">
          {clickWrap(
            'contact',
            <div>
              {photo ?? (
                <div className="flex h-14 w-14 items-center justify-center rounded bg-[#ffd900] text-base font-bold text-zinc-950">
                  {initials}
                </div>
              )}
              <div className="mt-3 text-[14px] font-bold leading-tight tracking-tight text-white">{name}</div>
              <div className="mt-0.5 text-[8.5px] font-medium uppercase tracking-[0.14em] text-[#ffd900]">{title}</div>
              <div className="mt-4">
                <p className={side}>Contact</p>
                <div className="mt-1.5 space-y-1 text-[8px] leading-4 text-zinc-300">
                  {basics.phone && <p>{basics.phone}</p>}
                  {basics.email && <p className="break-all">{basics.email}</p>}
                  {basics.linkedin && <p className="break-all">{basics.linkedin}</p>}
                  {contactLine && <p>{[basics.address, basics.location, basics.country].filter(Boolean).join(', ')}</p>}
                  {extras && <p className="text-zinc-500">{extras}</p>}
                </div>
              </div>
            </div>,
          )}
          {clickWrap(
            'skills',
            skills.length > 0 && (
              <div className="mt-4">
                <p className={side}>Skills</p>
                <ul className="mt-1.5 space-y-1">
                  {skills.map((s, i) => (
                    <li key={i} className="flex items-center gap-1.5 text-[8.5px] text-zinc-200">
                      <span className="h-[3px] w-[3px] shrink-0 rounded-full bg-[#ffd900]" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            ),
          )}
          {clickWrap(
            'education',
            education.length > 0 && (
              <div className="mt-4">
                <p className={side}>Education</p>
                <div className="mt-1.5 space-y-2">
                  {education.map((ed, i) => (
                    <div key={i}>
                      <p className="text-[8.5px] font-semibold text-white">{ed.degree}</p>
                      <p className="text-[7.5px] text-zinc-400">
                        {ed.school}
                        {(ed.start || ed.end) ? ` · ${ed.start}–${ed.end}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ),
          )}
        </aside>

        {/* white main column — summary + experience */}
        <div className={`min-w-0 flex-1 ${pad} ${spacing}`}>
          {clickWrap('summary', sections.summary)}
          {clickWrap('experience', sections.experience)}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full rounded border border-zinc-200 bg-white ${pad} text-left shadow-[0_24px_60px_-24px_rgba(0,0,0,0.25)] ${className}`}
      style={{fontFamily, zoom: SIZE_ZOOM[layout.fontSize] ?? '1'}}
    >
      {clickWrap('contact', header)}
      <div className={`mt-4 ${spacing}`}>
        {resolveSectionOrder(layout.sectionOrder).map((key) => clickWrap(key, sections[key]))}
      </div>
    </div>
  );
}

function SectionLabel({
  children,
  variant,
  accent,
}: {
  children: React.ReactNode;
  variant: CvTemplate;
  accent: string;
}) {
  return (
    <div
      className={`${
        variant === 'serif'
          ? 'border-b border-zinc-200 pb-1 text-[9.5px] font-bold uppercase tracking-[0.2em] text-zinc-800'
          : variant === 'onyx'
            ? 'border-b-2 border-[#ffd900] pb-1 text-[9px] font-bold uppercase tracking-[0.16em] text-zinc-950'
            : 'text-[8px] font-ui font-bold uppercase tracking-[0.18em]'
      } ${variant === 'classic' ? 'text-center' : ''}`}
      style={{color: variant === 'modern' ? accent : variant === 'serif' ? '#27272a' : variant === 'onyx' ? '#09090b' : '#a1a1aa'}}
    >
      {children}
    </div>
  );
}
