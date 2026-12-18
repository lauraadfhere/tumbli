/**
 * Stage 3 — Entity extraction (NER).
 * Rule-based extractor standing in for a spaCy pipeline: names, emails,
 * phones, links, job titles, companies, date ranges (+ total years),
 * degrees, and skills matched against an ESCO/O*NET-style taxonomy.
 */
import type {Section} from './segment';
import {TITLE_BANK} from '../ats';

export interface Entities {
  name: string;
  email: string;
  phone: string;
  links: string[];
  titles: string[];
  companies: string[];
  degrees: string[];
  skills: string[];
  dateRanges: {start: string; end: string; current: boolean}[];
  yearsOfExperience: number;
  seniority: 'junior' | 'mid' | 'senior' | 'lead' | 'unknown';
}

/** ESCO/O*NET-style skills taxonomy: canonical term → [aliases]. */
export const SKILL_TAXONOMY: [string, string[]][] = [
  // engineering
  ['JavaScript', ['js', 'ecmascript']],
  ['TypeScript', ['ts']],
  ['React', ['reactjs', 'react.js']],
  ['Next.js', ['nextjs']],
  ['Node.js', ['nodejs', 'node']],
  ['Python', ['python3']],
  ['Java', []],
  ['C#', ['csharp', 'c sharp', '.net', 'dotnet']],
  ['Go', ['golang']],
  ['Rust', []],
  ['PHP', []],
  ['Ruby on Rails', ['rails', 'ror']],
  ['SQL', ['mysql', 'postgresql', 'postgres', 'sqlite', 't-sql']],
  ['NoSQL', ['mongodb', 'mongo', 'dynamodb', 'cassandra', 'redis']],
  ['GraphQL', []],
  ['REST APIs', ['rest', 'restful', 'api design']],
  ['Docker', ['containers', 'containerization']],
  ['Kubernetes', ['k8s']],
  ['AWS', ['amazon web services', 'ec2', 's3', 'lambda']],
  ['Azure', ['microsoft azure']],
  ['GCP', ['google cloud']],
  ['CI/CD', ['ci cd', 'continuous integration', 'github actions', 'jenkins', 'gitlab ci']],
  ['Terraform', ['iac', 'infrastructure as code']],
  ['Linux', ['unix', 'bash', 'shell scripting']],
  ['Git', ['github', 'gitlab', 'version control']],
  ['Testing', ['unit testing', 'jest', 'pytest', 'cypress', 'tdd', 'qa']],
  ['Microservices', ['micro services', 'distributed systems']],
  ['Machine Learning', ['ml', 'deep learning', 'neural networks', 'pytorch', 'tensorflow']],
  // data
  ['Data Analysis', ['data analytics', 'analytics']],
  ['Excel', ['spreadsheet', 'vlookup', 'pivot tables']],
  ['Power BI', ['powerbi']],
  ['Tableau', []],
  ['Pandas', ['numpy']],
  ['ETL', ['data pipeline', 'airflow']],
  ['Statistics', ['statistical analysis', 'a/b testing', 'ab testing']],
  // design
  ['Figma', ['figjam']],
  ['Sketch', []],
  ['Adobe Creative Suite', ['photoshop', 'illustrator', 'indesign', 'adobe xd']],
  ['Design Systems', ['design tokens', 'component library']],
  ['Prototyping', ['wireframing', 'mockups', 'user flows']],
  ['User Research', ['usability testing', 'ux research', 'interviews']],
  ['UX Design', ['ux', 'user experience', 'interaction design']],
  ['UI Design', ['ui', 'user interface', 'visual design']],
  ['Accessibility', ['wcag', 'a11y', 'aria']],
  // marketing
  ['SEO', ['search engine optimization', 'sem', 'serp']],
  ['Google Analytics', ['ga4', 'analytics']],
  ['Content Marketing', ['content strategy', 'copywriting', 'blogging']],
  ['Email Marketing', ['mailchimp', 'newsletter', 'crm campaigns']],
  ['Paid Advertising', ['ppc', 'google ads', 'facebook ads', 'paid media']],
  ['Social Media', ['instagram', 'tiktok', 'linkedin marketing']],
  // sales / business
  ['CRM', ['salesforce', 'hubspot', 'pipedrive']],
  ['Negotiation', ['deal closing', 'contract negotiation']],
  ['Prospecting', ['lead generation', 'cold outreach', 'outbound']],
  ['Forecasting', ['pipeline management', 'quota']],
  // management
  ['Project Management', ['pmp', 'prince2']],
  ['Agile', ['scrum', 'kanban', 'sprint', 'safe']],
  ['Jira', ['confluence']],
  ['Stakeholder Management', ['stakeholders']],
  ['Budgeting', ['budget management', 'cost control']],
  ['Leadership', ['team leadership', 'people management', 'mentoring', 'coaching']],
  ['Hiring', ['recruiting', 'talent acquisition', 'interviewing']],
  // finance / ops
  ['Accounting', ['bookkeeping', 'quickbooks', 'gaap', 'reconciliation']],
  ['Financial Analysis', ['financial modeling', 'valuation', 'fp&a']],
  ['Supply Chain', ['logistics', 'procurement', 'inventory']],
  // healthcare / trades
  ['Nursing', ['patient care', 'rn', 'clinical']],
  ['Teaching', ['curriculum', 'lesson planning', 'classroom management']],
  // languages & soft
  ['Communication', ['presentation', 'public speaking', 'writing']],
  ['Problem Solving', ['troubleshooting', 'critical thinking']],
  ['Time Management', ['prioritization', 'organization']],
];

/** Alias → canonical lookup used by both CV and JD sides. */
export const SKILL_ALIASES = new Map<string, string>(
  SKILL_TAXONOMY.flatMap(([canon, aliases]) =>
    [canon, ...aliases].map((a) => [a.toLowerCase(), canon] as [string, string]),
  ),
);

/** Synonyms for general terms (stemming-lite + abbreviation mapping). */
export const SYNONYMS: Record<string, string> = {
  js: 'javascript', ts: 'typescript', py: 'python', k8s: 'kubernetes',
  'ci/cd': 'cicd', cicd: 'ci cd', db: 'database', fe: 'frontend', be: 'backend',
  fs: 'fullstack', 'full-stack': 'fullstack', 'front-end': 'frontend',
  'back-end': 'backend', ml: 'machine learning', ai: 'artificial intelligence',
  ux: 'user experience', ui: 'user interface', qa: 'testing', sre: 'devops',
  'sys admin': 'system administrator', 'sysadmin': 'system administrator',
};

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.]+/;
const PHONE_RE = /(\+?\d[\d\s()./-]{6,}\d)/;
const LINK_RE = /(https?:\/\/[^\s)]+|linkedin\.com\/\S+|github\.com\/\S+)/gi;
const RANGE_RE =
  /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)?[a-z]*\.?\s*(?:19|20)\d{2})\s*[-–—to]+\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)?[a-z]*\.?\s*(?:19|20)\d{2}|present|current|now|today|aujourd'hui|heute|actualidad|hasta la fecha|الآن|date)/gi;
const DEGREE_RE =
  /\b(ph\.?d|mba|msc|m\.sc|bsc|b\.sc|b\.?a\.?|m\.?a\.?|bachelor('?s)?|master('?s)?|doctorate|licence|associate degree|diploma|ingénieur|ingenieur)\b/i;
const ORG_SUFFIX_RE = /\b(inc|llc|ltd|gmbh|sarl|sas|sa|corp|co\.?|group|labs|studio|agency|technologies|systems|solutions|consulting|university|hospital|bank)\b/i;
const SENIORITY_RE = [
  {level: 'lead' as const, re: /\b(head of|lead|principal|director|vp\b|vice president|chief|staff engineer|architect)\b/i},
  {level: 'senior' as const, re: /\b(senior|sr\.?|iii\b|expert)\b/i},
  {level: 'junior' as const, re: /\b(junior|jr\.?|intern|trainee|entry[- ]level|graduate|assistant)\b/i},
];

function esc(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function extractSkills(text: string): string[] {
  const found = new Set<string>();
  const lower = text.toLowerCase();
  for (const [canon, aliases] of SKILL_TAXONOMY) {
    for (const term of [canon, ...aliases]) {
      if (new RegExp(`\\b${esc(term)}\\b`, 'i').test(lower)) {
        found.add(canon);
        break;
      }
    }
  }
  return [...found];
}

function toYearMonth(s: string): number {
  const year = Number(s.match(/(19|20)\d{2}/)?.[0] ?? 0);
  const months = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  const m = months.findIndex((mo) => new RegExp(mo, 'i').test(s));
  return year * 12 + (m >= 0 ? m : 0);
}

export function extractEntities(sections: Section[], fullText: string): Entities {
  const lines = fullText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const contact = sections.find((s) => s.kind === 'contact');
  const head = (contact?.lines ?? lines.slice(0, 8)).join('\n');

  const email = fullText.match(EMAIL_RE)?.[0] ?? '';
  const phone = fullText.match(PHONE_RE)?.[0]?.replace(/\s{2,}/g, ' ').trim() ?? '';
  const links = [...fullText.matchAll(LINK_RE)].map((m) => m[0]).slice(0, 6);

  // name: short capitalized line near top, above/before the email
  const emailIdx = lines.findIndex((l) => EMAIL_RE.test(l));
  const nameZone = lines.slice(0, Math.min(emailIdx > 0 ? emailIdx : 6, 8));
  const name =
    nameZone.find(
      (l) =>
        l.split(/\s+/).length >= 2 && l.split(/\s+/).length <= 4 &&
        l.length < 40 && !EMAIL_RE.test(l) && !PHONE_RE.test(l) &&
        /^[A-ZÀ-Þ]/u.test(l) && !/resume|curriculum|cv\b|vitae/i.test(l),
    ) ?? '';

  // titles: bank hits + "X at Company" patterns
  const titles = new Set<string>();
  for (const line of lines.slice(0, 25)) {
    if (line.length > 60) continue;
    const hit = TITLE_BANK.find((t) => new RegExp(`\\b${esc(t)}\\b`, 'i').test(line));
    if (hit) titles.add(hit);
  }
  const exp = sections.find((s) => s.kind === 'experience');
  for (const line of exp?.lines ?? []) {
    const m = line.match(/^([A-ZÀ-Þ][\w'&/ .-]{3,45}?)\s+(?:at|@|\||,|–|-|—)\s+(.{2,50})$/u);
    if (m && !RANGE_RE.test(line)) titles.add(m[1].trim());
  }

  // companies: org-suffix lines + "at X" captures
  const companies = new Set<string>();
  for (const line of lines) {
    if (ORG_SUFFIX_RE.test(line) && line.length < 70) {
      const c = line.replace(/^[•\-*]\s*/, '').split(/\s*[-–—|]\s*/)[0].trim();
      if (c.length > 2 && c.length < 50) companies.add(c);
    }
  }
  for (const line of exp?.lines ?? []) {
    const m = line.match(/\b(?:at|@)\s+([A-ZÀ-Þ][\w&' .-]{2,40})/u);
    if (m) companies.add(m[1].trim());
  }

  // degrees
  const edu = sections.find((s) => s.kind === 'education');
  const degrees = new Set<string>();
  for (const line of [...(edu?.lines ?? []), ...lines.filter((l) => DEGREE_RE.test(l))]) {
    const m = line.match(DEGREE_RE);
    if (m) degrees.add(m[0].replace(/\./g, '').toUpperCase());
  }

  // date ranges → total years
  const ranges: Entities['dateRanges'] = [];
  let totalMonths = 0;
  const nowYm = new Date().getFullYear() * 12 + new Date().getMonth();
  for (const m of fullText.matchAll(RANGE_RE)) {
    const current = /present|current|now|today|aujourd|heute|actualidad|hasta|الآن|date/i.test(m[2]);
    const start = toYearMonth(m[1]);
    const end = current ? nowYm : toYearMonth(m[2]);
    if (start && end > start) {
      totalMonths += Math.min(end - start, 240);
      ranges.push({start: m[1].trim(), end: m[2].trim(), current});
    }
    if (ranges.length >= 8) break;
  }

  // seniority
  let seniority: Entities['seniority'] = 'unknown';
  for (const {level, re} of SENIORITY_RE) {
    if (re.test(head + '\n' + (exp?.lines.slice(0, 3).join(' ') ?? ''))) {
      seniority = level;
      break;
    }
  }
  if (seniority === 'unknown') {
    const yrs = totalMonths / 12;
    seniority = yrs >= 7 ? 'senior' : yrs >= 3 ? 'mid' : yrs > 0 ? 'junior' : 'unknown';
  }

  return {
    name, email, phone, links,
    titles: [...titles].slice(0, 6),
    companies: [...companies].slice(0, 8),
    degrees: [...degrees].slice(0, 5),
    skills: extractSkills(fullText),
    dateRanges: ranges,
    yearsOfExperience: Math.round((totalMonths / 12) * 10) / 10,
    seniority,
  };
}
