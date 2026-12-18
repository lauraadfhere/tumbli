import type {CvData, CvExperience, CvEducation} from './cv';
import {TITLE_BANK} from './ats';

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.]+/;
const PHONE_RE = /(\+?\d[\d\s()./-]{6,}\d)/;
const DATE_RANGE_RE =
  /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)?[a-z]*\.?\s*(?:19|20)\d{2})\s*[-–—to]+\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)?[a-z]*\.?\s*(?:19|20)\d{2}|present|current|now|today|aujourd'hui|heute|actualidad|hasta la fecha|الآن)/i;
const EDU_RE =
  /universit|college|school|institut|bachelor|master|licence|doctorat|phd|mba|b\.?a\.?|b\.?sc|m\.?sc|degree|diploma|lycée|école|hochschule|universität|جامعة|مدرسة|بكالوريوس|ماجستير/i;

const SECTION_RE = {
  summary: /^(summary|profile|objective|about|resumen|profil|résumé|profil professionnel|zusammenfassung|الملخص)\b/i,
  experience: /^(experience|employment|work history|expérience|berufserfahrung|experiencia|الخبرة)/i,
  education: /^(education|formation|ausbildung|educación|studium|التعليم)/i,
  skills: /^(skills|compétences|habilidades|kenntnisse|fähigkeiten|المهارات)/i,
};

const SKILL_VOCAB = [
  'Figma', 'Design systems', 'Prototyping', 'Wireframing', 'User research', 'Accessibility',
  'TypeScript', 'JavaScript', 'React', 'Next.js', 'Node.js', 'Python', 'SQL', 'Git',
  'REST APIs', 'GraphQL', 'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Testing',
  'SEO', 'Google Analytics', 'Content strategy', 'Email marketing', 'A/B testing',
  'CRM', 'Salesforce', 'Negotiation', 'Excel', 'Power BI', 'Tableau', 'Statistics',
  'Project management', 'Agile', 'Scrum', 'Jira', 'Communication', 'Leadership',
  'Teamwork', 'Problem solving', 'Time management', 'Customer service', 'Sales',
  'Accounting', 'Recruiting', 'Teaching', 'Nursing', 'Data entry', 'Writing',
];

function cap(s: string) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

function looksLikeName(line: string): boolean {
  const w = line.trim().split(/\s+/);
  return (
    w.length >= 2 &&
    w.length <= 4 &&
    line.length < 40 &&
    !EMAIL_RE.test(line) &&
    !PHONE_RE.test(line) &&
    /^[A-ZÀ-Þ]/u.test(line) &&
    !/resume|curriculum|cv\b|vitae/i.test(line)
  );
}

function findSection(lines: string[], re: RegExp): number {
  return lines.findIndex((l) => re.test(l.trim()));
}

/** Parse raw CV text into a best-effort CvData patch. */
export function parseCvText(text: string): Partial<CvData> {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const patch: Partial<CvData> = {};
  const basics: Partial<CvData['basics']> = {};

  // --- contact ---
  const email = text.match(EMAIL_RE)?.[0];
  if (email) basics.email = email;
  const phone = text.match(PHONE_RE)?.[0]?.replace(/\s{2,}/g, ' ').trim();
  if (phone && phone.replace(/\D/g, '').length >= 7) basics.phone = phone;

  // --- name: first short capitalized line, prefer the line above the email ---
  const emailLine = lines.findIndex((l) => EMAIL_RE.test(l));
  const nameCandidates = lines.slice(0, Math.min(emailLine > 0 ? emailLine : 6, 8));
  const name = nameCandidates.find(looksLikeName);
  if (name) {
    const parts = name.split(/\s+/);
    basics.firstName = parts[0];
    basics.lastName = parts.slice(1).join(' ');
    basics.fullName = name;
  }

  // --- headline: any line matching a known title ---
  for (const line of lines.slice(0, 15)) {
    const hit = TITLE_BANK.find((t) => new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(line));
    if (hit && line.length < 60) {
      basics.headline = hit;
      break;
    }
  }

  // --- location: "City, Country" pattern near the top ---
  const locLine = lines.slice(0, 10).find((l) => /^[A-ZÀ-Þ][a-zà-ÿ' -]+,\s*[A-ZÀ-Þ][a-zà-ÿ' -]+$/.test(l) && l.length < 50);
  if (locLine) {
    const [city, country] = locLine.split(',').map((s) => s.trim());
    basics.location = city;
    basics.country = country;
  }

  if (Object.keys(basics).length) patch.basics = basics as CvData['basics'];

  // --- section splitting ---
  const idx = {
    summary: findSection(lines, SECTION_RE.summary),
    experience: findSection(lines, SECTION_RE.experience),
    education: findSection(lines, SECTION_RE.education),
    skills: findSection(lines, SECTION_RE.skills),
  };
  const boundaries = Object.values(idx).filter((i) => i >= 0).sort((a, b) => a - b);
  const slice = (from: number) =>
    lines.slice(from + 1, boundaries.find((b) => b > from) ?? lines.length);

  if (idx.summary >= 0) {
    const s = slice(idx.summary).join(' ').slice(0, 500);
    if (s.length > 30) patch.summary = s;
  } else {
    const para = text.split(/\n\s*\n/).find((p) => p.trim().length > 60 && p.trim().length < 500);
    if (para) patch.summary = para.trim().replace(/\s+/g, ' ');
  }

  // --- experience: date ranges anchor entries ---
  const expZone = idx.experience >= 0 ? slice(idx.experience) : lines;
  const experience: CvExperience[] = [];
  for (let i = 0; i < expZone.length; i++) {
    const m = expZone[i].match(DATE_RANGE_RE);
    if (!m) continue;
    const title = expZone[i - 1] && !DATE_RANGE_RE.test(expZone[i - 1]) ? expZone[i - 1] : '';
    const [role, company] = title.split(/\s+[-–—|@]\s+|\s+at\s+/i);
    const bullets: string[] = [];
    for (let j = i + 1; j < Math.min(i + 4, expZone.length); j++) {
      const l = expZone[j].replace(/^[•\-*▪◦]\s*/, '');
      if (DATE_RANGE_RE.test(l)) break;
      if (l.length > 15 && l.length < 200) bullets.push(l);
    }
    const isCurrent = /present|current|now|today|aujourd|heute|actualidad|hasta|الآن/i.test(m[2]);
    experience.push({
      role: cap((role ?? '').trim()),
      company: (company ?? '').trim(),
      start: (m[1].match(/\d{4}/)?.[0] ?? m[1]).trim(),
      end: isCurrent ? '' : (m[2].match(/\d{4}/)?.[0] ?? m[2]).trim(),
      current: isCurrent,
      bullets: bullets.slice(0, 4),
    });
    if (experience.length >= 6) break;
  }
  if (experience.length) patch.experience = experience;

  // --- education ---
  const eduZone = idx.education >= 0 ? slice(idx.education) : lines.filter((l) => EDU_RE.test(l));
  const education: CvEducation[] = [];
  for (const line of eduZone) {
    if (!EDU_RE.test(line) || line.length > 140) continue;
    const year = line.match(/(19|20)\d{2}/)?.[0] ?? '';
    const degree = line.replace(/,?\s*(19|20)\d{2}.*$/, '').trim();
    const [deg, school] = degree.split(/\s+[-–—|@,]\s+/);
    education.push({degree: cap((deg ?? degree).trim()), school: (school ?? '').trim(), start: '', end: year});
    if (education.length >= 4) break;
  }
  if (education.length) patch.education = education;

  // --- skills: vocab hits across the whole text (skills zone first) ---
  const haystack = idx.skills >= 0 ? slice(idx.skills).join(' ') : text;
  const skills = new Set<string>();
  for (const skill of SKILL_VOCAB) {
    const re = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (re.test(haystack)) skills.add(skill);
  }
  if (skills.size) patch.skills = [...skills].slice(0, 15);

  return patch;
}

/** Extract text from a PDF file using pdf.js (dynamic import keeps it off the main bundle). */
export async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/legacy/build/pdf.worker.min.mjs`;
  const data = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({data}).promise;
  const parts: string[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    parts.push(
      content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' '),
    );
  }
  return parts.join('\n');
}
