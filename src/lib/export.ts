import type {CvData} from '@/lib/cv';
import type {CoverLetterData} from '@/lib/cl';
import {resolveSectionOrder} from '@/lib/cv';

function esc(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'Arial, Helvetica, sans-serif';

/** Word-openable .doc — full-fidelity editable export of the CV. */
export function exportCvDoc(data: CvData, title = 'cv') {
  const {basics, summary, experience, education, skills, layout} = data;
  const serif = layout.template === 'serif' || layout.font === 'serif';
  const font = serif ? SERIF : SANS;
  const name =
    `${basics.firstName} ${basics.lastName}`.trim() || basics.fullName || 'Your Name';
  const accent = layout.accent || '#18181b';

  const contact = [
    basics.email,
    basics.phone,
    basics.linkedin,
    [basics.location, basics.country].filter(Boolean).join(', '),
  ]
    .filter(Boolean)
    .join(' &nbsp;·&nbsp; ');

  const H2 = (label: string) =>
    `<h2 style="font-family:${font};font-size:11pt;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#27272a;border-bottom:1px solid #d4d4d8;padding-bottom:4px;margin:18pt 0 8pt;">${label}</h2>`;

  const sections: Record<string, string> = {
    summary: summary.trim()
      ? `${H2('Summary')}<p style="margin:0;font-size:10pt;line-height:1.5;color:#3f3f46;">${esc(summary)}</p>`
      : '',
    experience:
      H2('Experience') +
      experience
        .map(
          (job) => `<p style="margin:10pt 0 0;font-size:8.5pt;color:#71717a;">${esc(job.start)} – ${job.current ? 'Present' : esc(job.end)}</p>
<p style="margin:2pt 0 0;font-size:11pt;"><b>${esc(job.role)}</b>${job.company ? `<i>, ${esc(job.company)}</i>` : ''}</p>
<ul style="margin:3pt 0 0;padding-left:16pt;">${job.bullets
            .filter((b) => b.trim())
            .map((b) => `<li style="font-size:10pt;line-height:1.45;color:#3f3f46;">${esc(b)}</li>`)
            .join('')}</ul>`,
        )
        .join(''),
    education:
      education.length > 0
        ? H2('Education') +
          education
            .map(
              (ed) => `<p style="margin:6pt 0 0;font-size:10.5pt;"><b>${esc(ed.degree)}</b>${ed.school ? `<i>, ${esc(ed.school)}</i>` : ''}<span style="color:#71717a;font-size:9pt;"> — ${esc(ed.start)}–${esc(ed.end)}</span></p>`,
            )
            .join('')
        : '',
    skills:
      skills.length > 0
        ? `${H2('Skills')}<p style="margin:0;font-size:10pt;color:#3f3f46;">${skills.map(esc).join(' · ')}</p>`
        : '',
  };

  const body = resolveSectionOrder(layout.sectionOrder)
    .map((k) => sections[k])
    .join('');

  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head><meta charset="utf-8"><title>${esc(title)}</title></head>
<body style="font-family:${font};color:#18181b;max-width:640px;margin:0 auto;">
<h1 style="font-size:22pt;font-weight:bold;color:${accent};margin:0 0 2pt;letter-spacing:0;">${esc(name)}</h1>
${basics.headline ? `<p style="margin:0 0 10pt;font-size:9.5pt;font-weight:bold;letter-spacing:2.5px;text-transform:uppercase;color:#3f3f46;">${esc(basics.headline)}</p>` : ''}
<p style="margin:0;font-size:9.5pt;color:#52525b;border-top:1px solid #d4d4d8;border-bottom:1px solid #d4d4d8;padding:6pt 0;">${contact}</p>
${body}
</body></html>`;

  downloadBlob(
    `${title || 'cv'}.doc`,
    new Blob(['﻿' + html], {type: 'application/msword;charset=utf-8'}),
  );
}

/** Plain-text export — ATS-safe, paste-anywhere. */
export function exportCvTxt(data: CvData, title = 'cv') {
  const {basics, summary, experience, education, skills, layout} = data;
  const name =
    `${basics.firstName} ${basics.lastName}`.trim() || basics.fullName || 'Your Name';

  const parts: Record<string, string> = {
    summary: summary.trim() ? `SUMMARY\n${summary.trim()}` : '',
    experience: experience.length
      ? 'EXPERIENCE\n' +
        experience
          .map(
            (job) =>
              `${job.role}${job.company ? ` — ${job.company}` : ''}\n${job.start} - ${job.current ? 'Present' : job.end}\n${job.bullets
                .filter((b) => b.trim())
                .map((b) => `• ${b.trim()}`)
                .join('\n')}`,
          )
          .join('\n\n')
      : '',
    education: education.length
      ? 'EDUCATION\n' +
        education.map((ed) => `${ed.degree}${ed.school ? ` — ${ed.school}` : ''} (${ed.start}–${ed.end})`).join('\n')
      : '',
    skills: skills.length ? `SKILLS\n${skills.join(', ')}` : '',
  };

  const body = resolveSectionOrder(layout.sectionOrder)
    .map((k) => parts[k])
    .filter(Boolean)
    .join('\n\n');

  const contact = [basics.email, basics.phone, basics.linkedin, basics.location]
    .filter(Boolean)
    .join('  ·  ');

  const txt = `${name}\n${basics.headline ? `${basics.headline}\n` : ''}${contact}\n\n${body}\n`;
  downloadBlob(`${title || 'cv'}.txt`, new Blob([txt], {type: 'text/plain;charset=utf-8'}));
}

/** LaTeX source export — compilable with pdfLaTeX/XeLaTeX. */
/** Generate the .tex source for a CV — used by the LaTeX editor view and the download. */
export function buildCvTex(data: CvData): string {
  const {basics, summary, experience, education, skills, layout} = data;
  const tx = (s: string) =>
    s
      .replace(/([&%$#_{}])/g, '\\$1')
      .replace(/~/g, '\\textasciitilde{}')
      .replace(/\^/g, '\\textasciicircum{}');
  const name = `${basics.firstName} ${basics.lastName}`.trim() || basics.fullName || 'Your Name';
  const contact = [basics.email, basics.phone, basics.linkedin, basics.location]
    .filter(Boolean)
    .map(tx)
    .join(' $\\cdot$ ');

  const sections: Record<string, string> = {
    summary: summary.trim()
      ? `\\section*{Summary}\n${tx(summary.trim())}`
      : '',
    experience:
      `\\section*{Experience}\n` +
      experience
        .map((job) => {
          const bullets = job.bullets.filter((b) => b.trim());
          return `\\textbf{${tx(job.role)}}${job.company ? `, \\textit{${tx(job.company)}}` : ''} \\hfill ${tx(job.start)}--${job.current ? 'Present' : tx(job.end)}\n` +
            (bullets.length
              ? `\\begin{itemize}[leftmargin=1.2em,itemsep=1pt]\n${bullets.map((b) => `  \\item ${tx(b.trim())}`).join('\n')}\n\\end{itemize}`
              : '');
        })
        .join('\n\\vspace{4pt}\n'),
    education:
      education.length > 0
        ? `\\section*{Education}\n` +
          education
            .map(
              (ed) =>
                `\\textbf{${tx(ed.degree)}}${ed.school ? `, \\textit{${tx(ed.school)}}` : ''} \\hfill ${tx(ed.start)}--${tx(ed.end)}`,
            )
            .join('\n\\vspace{3pt}\n')
        : '',
    skills:
      skills.length > 0
        ? `\\section*{Skills}\n${skills.map(tx).join(' $\\cdot$ ')}`
        : '',
  };

  const body = resolveSectionOrder(layout.sectionOrder)
    .map((k) => sections[k])
    .filter(Boolean)
    .join('\n\n');

  const tex = `\\documentclass[10pt,a4paper]{article}
\\usepackage[margin=2cm]{geometry}
\\usepackage[T1]{fontenc}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\pagestyle{empty}
\\setlength{\\parindent}{0pt}
\\begin{document}

{\\LARGE\\bfseries ${tx(name)}}\\\\[4pt]
${basics.headline ? `{\\small\\textsc{${tx(basics.headline)}}}\\\\[6pt]` : ''}
{\\footnotesize ${contact}}
\\vspace{4pt}\\hrule\\vspace{10pt}

${body}

\\end{document}
`;
  return tex;
}

export function exportCvTex(data: CvData, title = 'cv') {
  downloadBlob(`${title || 'cv'}.tex`, new Blob([buildCvTex(data)], {type: 'application/x-tex;charset=utf-8'}));
}

/** Word-openable .doc export for cover letters — classic business-letter layout. */
export function exportClDoc(data: CoverLetterData, title = 'cover-letter', today = '') {
  const paras = data.body
    .split(/\n{2,}/)
    .filter((p) => p.trim())
    .map((p) => `<p style="margin:0 0 10pt;font-size:11pt;line-height:1.5;color:#3f3f46;">${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('');

  const recipient = [
    data.recipient.name ? `<b>${esc(data.recipient.name)}</b>` : '',
    esc(data.recipient.company),
    esc(data.recipient.location),
  ]
    .filter(Boolean)
    .join('<br>');

  const WORD_FONTS: Record<string, string> = {
    sans: SANS, ui: SANS, serif: SERIF, instrument: SERIF, arial: 'Arial, sans-serif',
    georgia: 'Georgia, serif', times: '"Times New Roman", serif',
    trebuchet: '"Trebuchet MS", sans-serif', mono: '"Courier New", monospace',
  };
  const font = WORD_FONTS[data.layout?.font ?? 'serif'] ?? SERIF;
  const accent = data.layout?.accent || '#18181b';

  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head><meta charset="utf-8"><title>${esc(title)}</title></head>
<body style="font-family:${font};color:#18181b;max-width:640px;margin:0 auto;">
<p style="text-align:right;margin:0;font-size:15pt;font-weight:bold;color:${accent};">${esc(data.sender.name)}</p>
<p style="text-align:right;margin:2pt 0 0;font-size:9.5pt;color:#52525b;">${esc([data.sender.location, data.sender.email, data.sender.phone].filter(Boolean).join(' · '))}</p>
<p style="margin:24pt 0 0;font-size:10.5pt;color:#52525b;">${esc(data.date || today)}</p>
<p style="margin:14pt 0 0;font-size:10.5pt;">${recipient}</p>
${data.subject ? `<p style="margin:16pt 0 0;font-size:10.5pt;font-weight:bold;color:${accent};">Subject: ${esc(data.subject)}</p>` : ''}
<p style="margin:16pt 0 10pt;font-size:11pt;">${esc(data.greeting)}</p>
${paras}
<p style="margin:20pt 0 0;font-size:11pt;">${esc(data.closing)}</p>
<p style="margin:14pt 0 0;font-family:'Brush Script MT','Segoe Script',cursive;font-size:18pt;">${esc(data.sender.name)}</p>
</body></html>`;

  downloadBlob(
    `${title || 'cover-letter'}.doc`,
    new Blob(['﻿' + html], {type: 'application/msword;charset=utf-8'}),
  );
}
