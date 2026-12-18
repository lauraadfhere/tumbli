import type {CvData} from './cv';

export interface AtsCheck {
  id: string;
  ok: boolean;
  points: number;
  max: number;
  stage: string;
}

export interface AtsReport {
  score: number;
  checks: AtsCheck[];
}

const ACTION_VERBS = new Set([
  'led', 'built', 'created', 'designed', 'launched', 'improved', 'increased',
  'reduced', 'delivered', 'managed', 'developed', 'shipped', 'grew', 'drove',
  'implemented', 'optimized', 'streamlined', 'automated', 'negotiated',
  'achieved', 'generated', 'spearheaded', 'orchestrated', 'mentored',
  'coached', 'founded', 'scaled', 'cut', 'boosted', 'transformed', 'won',
  'produced', 'engineered', 'architected', 'migrated', 'refactored',
  'established', 'introduced', 'expanded', 'saved', 'secured', 'closed',
]);

const METRIC_RE =
  /(\d+\s?%|\$\s?\d|€\s?\d|\d+\s?[kKmMx]|\b\d{2,}\b|\b\d+(\.\d+)?\s?(users?|customers?|clients?|team|people|engineers?|designers?|hours?|days?|weeks?|months?|projects?|requests?|revenue|sales|downloads?)\b)/;

function firstWord(s: string) {
  return s.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') ?? '';
}

export function atsReport(data: CvData): AtsReport {
  const b = data.basics;
  const bullets = data.experience.flatMap((e) => e.bullets).filter((x) => x.trim());
  const verbBullets = bullets.filter((x) => ACTION_VERBS.has(firstWord(x)));
  const metricBullets = bullets.filter((x) => METRIC_RE.test(x));
  const summaryLen = data.summary.trim().length;
  const dated = data.experience.filter((e) => e.start && (e.end || e.current)).length;

  const checks: AtsCheck[] = [
    {id: 'name', ok: b.fullName.trim().length > 1, points: 0, max: 8, stage: 'contact'},
    {id: 'email', ok: /^\S+@\S+\.\S+$/.test(b.email), points: 0, max: 8, stage: 'contact'},
    {id: 'phone', ok: b.phone.trim().length > 4, points: 0, max: 5, stage: 'contact'},
    {id: 'location', ok: b.location.trim().length > 1, points: 0, max: 4, stage: 'contact'},
    {id: 'headline', ok: b.headline.trim().length > 4, points: 0, max: 8, stage: 'contact'},
    {
      id: 'summary',
      ok: summaryLen >= 50 && summaryLen <= 400,
      points: summaryLen >= 50 && summaryLen <= 400 ? 12 : summaryLen > 0 ? 5 : 0,
      max: 12,
      stage: 'summary',
    },
    {id: 'experience', ok: data.experience.length > 0, points: 0, max: 8, stage: 'experience'},
    {
      id: 'dates',
      ok: data.experience.length > 0 && dated === data.experience.length,
      points: data.experience.length ? (dated === data.experience.length ? 6 : 2) : 0,
      max: 6,
      stage: 'experience',
    },
    {
      id: 'bullets',
      ok: bullets.length >= 3,
      points: Math.min(10, bullets.length * 3),
      max: 10,
      stage: 'experience',
    },
    {
      id: 'verbs',
      ok: bullets.length > 0 && verbBullets.length / bullets.length >= 0.5,
      points: bullets.length ? Math.round((verbBullets.length / bullets.length) * 8) : 0,
      max: 8,
      stage: 'experience',
    },
    {
      id: 'metrics',
      ok: bullets.length > 0 && metricBullets.length / bullets.length >= 0.3,
      points: bullets.length ? Math.round((metricBullets.length / bullets.length) * 8) : 0,
      max: 8,
      stage: 'experience',
    },
    {id: 'education', ok: data.education.length > 0, points: 0, max: 5, stage: 'education'},
    {
      id: 'skills',
      ok: data.skills.length >= 5,
      points: data.skills.length >= 5 ? 8 : data.skills.length >= 3 ? 4 : 0,
      max: 8,
      stage: 'skills',
    },
    {id: 'skillCap', ok: data.skills.length <= 20, points: 0, max: 2, stage: 'skills'},
  ];

  for (const c of checks) if (c.ok) c.points = c.points || c.max;
  return {score: Math.min(100, checks.reduce((s, c) => s + c.points, 0)), checks};
}

/** Per-stage completion 0..1 used by the stage rail progress. */
export function stageCompletion(data: CvData, stage: string): number {
  const b = data.basics;
  switch (stage) {
    case 'contact': {
      const fields = [b.fullName, b.headline, b.email, b.phone, b.location];
      return fields.filter((f) => f.trim()).length / fields.length;
    }
    case 'summary':
      return data.summary.trim().length >= 50 ? 1 : data.summary.trim() ? 0.4 : 0;
    case 'experience': {
      if (!data.experience.length) return 0;
      const full = data.experience.filter(
        (e) => e.role && e.company && e.start && (e.end || e.current) && e.bullets.some((x) => x.trim()),
      ).length;
      return full / data.experience.length;
    }
    case 'education': {
      if (!data.education.length) return 0;
      const full = data.education.filter((e) => e.school && e.degree).length;
      return full / data.education.length;
    }
    case 'skills':
      return Math.min(1, data.skills.length / 5);
    case 'arrange':
      return 1;
    default:
      return 0;
  }
}

// ---------- Smart suggestions ----------

const SKILL_BANK: {match: RegExp; skills: string[]}[] = [
  {
    match: /design|ux|ui|product/i,
    skills: ['Figma', 'Design systems', 'Prototyping', 'Wireframing', 'User research', 'Accessibility', 'Interaction design'],
  },
  {
    match: /engineer|develop|software|frontend|backend|full[\s-]?stack|web/i,
    skills: ['TypeScript', 'React', 'Node.js', 'SQL', 'REST APIs', 'Git', 'Testing', 'CI/CD'],
  },
  {
    match: /data|analy|science|bi\b/i,
    skills: ['SQL', 'Python', 'Excel', 'Dashboards', 'Statistics', 'Power BI', 'Data modeling'],
  },
  {
    match: /market|seo|content|growth|social/i,
    skills: ['SEO', 'Google Analytics', 'Content strategy', 'Email marketing', 'A/B testing', 'Paid ads'],
  },
  {
    match: /sales|account|business dev|bd\b/i,
    skills: ['CRM', 'Prospecting', 'Negotiation', 'Pipeline management', 'Forecasting'],
  },
  {
    match: /project|product manager|pm\b|operations|ops/i,
    skills: ['Roadmapping', 'Stakeholder management', 'Agile', 'Jira', 'Risk management', 'OKRs'],
  },
];

const GENERIC_SKILLS = [
  'Communication', 'Teamwork', 'Problem solving', 'Time management',
  'Leadership', 'Adaptability', 'Critical thinking',
];

export function suggestSkills(headline: string, existing: string[]): string[] {
  const have = new Set(existing.map((s) => s.toLowerCase()));
  const bank = SKILL_BANK.find((b) => b.match.test(headline))?.skills ?? [];
  return [...bank, ...GENERIC_SKILLS].filter((s) => !have.has(s.toLowerCase())).slice(0, 10);
}

export const TITLE_BANK = [
  'Product Designer', 'UX Designer', 'UI Designer', 'Graphic Designer',
  'Software Engineer', 'Frontend Developer', 'Backend Developer',
  'Full-Stack Developer', 'Mobile Developer', 'DevOps Engineer',
  'Data Analyst', 'Data Scientist', 'Machine Learning Engineer',
  'Product Manager', 'Project Manager', 'Business Analyst',
  'Marketing Manager', 'SEO Specialist', 'Content Writer', 'Copywriter',
  'Social Media Manager', 'Sales Representative', 'Account Manager',
  'Customer Success Manager', 'HR Specialist', 'Recruiter',
  'Financial Analyst', 'Accountant', 'Operations Manager',
  'Teacher', 'Nurse', 'Consultant', 'Legal Counsel',
];

export function titleSuggestions(query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return TITLE_BANK.slice(0, 8);
  return TITLE_BANK.filter((t) => t.toLowerCase().includes(q)).slice(0, 8);
}

const BULLET_BANK: {match: RegExp; bullets: string[]}[] = [
  {
    match: /design|ux|ui/i,
    bullets: [
      'Redesigned [flow/page] — improved conversion by X%',
      'Built and maintained a design system used by N product teams',
      'Led user research with N interviews, shaping the roadmap',
    ],
  },
  {
    match: /engineer|develop|software/i,
    bullets: [
      'Built [feature] serving N requests/day with 99.9% uptime',
      'Cut load time by X% by [optimization]',
      'Shipped N releases with automated tests and CI/CD',
    ],
  },
  {
    match: /market|seo|content/i,
    bullets: [
      'Grew organic traffic by X% through SEO and content strategy',
      'Ran campaigns generating $N in pipeline',
      'Increased email open rates by X% via A/B testing',
    ],
  },
  {
    match: /sales|account/i,
    bullets: [
      'Closed $N in new business, X% above quota',
      'Built a pipeline of N qualified opportunities',
      'Retained N% of accounts through quarterly reviews',
    ],
  },
  {
    match: /data|analy/i,
    bullets: [
      'Built dashboards used weekly by N stakeholders',
      'Automated reporting, saving N hours per week',
      'Identified insights that drove a X% lift in [metric]',
    ],
  },
];

const GENERIC_BULLETS = [
  'Improved [metric] by X% through [initiative]',
  'Led a team of N to deliver [project] on time',
  'Reduced [cost/time] by X% by [action]',
  'Launched [initiative] that generated [result]',
];

export function suggestBullets(role: string): string[] {
  const bank = BULLET_BANK.find((b) => b.match.test(role))?.bullets ?? [];
  return [...bank, ...GENERIC_BULLETS].slice(0, 5);
}

export const SUMMARY_STARTERS = [
  '{role} with X+ years of experience in [domain]. Skilled at [top skill] and [second skill].',
  'Results-driven {role} focused on [outcome]. Known for [strength] and [strength].',
  '{role} who turns [problem] into [result]. Previously at [company].',
];

export function applyStarter(template: string, headline: string): string {
  return template.replace('{role}', headline.trim() || 'Professional');
}

// ---------- Local "AI" generation (template-based until a real model is wired) ----------

const UPGRADE_VERBS: Record<string, string> = {
  managed: 'Supervised', worked: 'Delivered', made: 'Produced', did: 'Executed',
  helped: 'Supported', handled: 'Owned', was: 'Drove',
};

const GEN_VERBS = ['Spearheaded', 'Led', 'Delivered', 'Built', 'Drove', 'Managed', 'Improved'];

function cleanInput(raw: string): string {
  return raw
    .trim()
    .replace(/^i\s+/i, '')
    .replace(/\betc\.?\b/gi, '')
    .replace(/[.,;!\s]+$/, '')
    .replace(/\s{2,}/g, ' ');
}

export function generateBullet(raw: string): string {
  const input = cleanInput(raw);
  if (!input) return '';
  const first = firstWord(input);
  if (UPGRADE_VERBS[first]) {
    const rest = input.slice(input.indexOf(' ') + 1);
    return `${UPGRADE_VERBS[first]} ${rest.replace(/\band\b/gi, 'and')}.`;
  }
  if (ACTION_VERBS.has(first)) {
    return `${input[0].toUpperCase()}${input.slice(1)}.`;
  }
  const verb = GEN_VERBS[input.length % GEN_VERBS.length];
  const noun = input[0].toLowerCase() + input.slice(1);
  return `${verb} ${noun}.`;
}

export function generateSummary(headline: string, skills: string[]): string {
  const role = headline.trim() || 'Professional';
  const top = skills.slice(0, 3);
  const skillPart =
    top.length >= 2
      ? `Skilled at ${top.slice(0, -1).join(', ')} and ${top[top.length - 1]}.`
      : top.length === 1
        ? `Skilled at ${top[0]}.`
        : '';
  return `${role} with a track record of turning requirements into measurable results. ${skillPart} Focused on quality, speed and impact.`.replace(/\s{2,}/g, ' ').trim();
}

/** Example fragments shown under the generator — click "Enhance" to load them. */
export const AI_EXAMPLES_BULLETS = [
  'administer medications, collaborate on care plans, educate patients',
  'created work schedule',
  'communication',
  'managed construction sites for low voltage/CAT cabling etc',
];

export const AI_EXAMPLES_SUMMARY = [
  'experienced nurse who cares for patients',
  'software developer building web apps',
  'marketing person growing brands',
];

// ---------- Mistakes panel: grouped issues + auto-fix ----------

export type FixKind = 'spaces' | 'punct' | 'verbs' | 'summary' | 'skills';

export interface CvIssue {
  id: string;
  stage: string;
  fix?: FixKind;
  detail?: string;
}

export interface IssueGroup {
  id: string;
  issues: CvIssue[];
}

const squeeze = (s: string) => s.replace(/\s{2,}/g, ' ').trim();

export function cvIssues(data: CvData): IssueGroup[] {
  const b = data.basics;

  const contact: CvIssue[] = [];
  if (b.fullName.trim().length <= 1) contact.push({id: 'name', stage: 'contact'});
  if (!/^\S+@\S+\.\S+$/.test(b.email)) contact.push({id: 'email', stage: 'contact'});
  if (b.phone.trim().length <= 4) contact.push({id: 'phone', stage: 'contact'});
  if (b.location.trim().length <= 1) contact.push({id: 'location', stage: 'contact'});
  if (b.headline.trim().length <= 4) contact.push({id: 'headline', stage: 'contact'});

  const grammar: CvIssue[] = [];
  (Object.keys(b) as (keyof typeof b)[]).forEach((k) => {
    const v = b[k];
    if (typeof v === 'string' && v && squeeze(v) !== v) {
      grammar.push({id: 'spaces', stage: 'contact', fix: 'spaces', detail: String(k)});
    }
  });
  if (data.summary && squeeze(data.summary) !== data.summary) {
    grammar.push({id: 'spaces', stage: 'summary', fix: 'spaces', detail: 'summary'});
  }
  data.experience.forEach((e, ei) => {
    e.bullets.forEach((bl, bi) => {
      const txt = bl.trim();
      if (!txt) return;
      if (squeeze(bl) !== bl) {
        grammar.push({id: 'spaces', stage: 'experience', fix: 'spaces', detail: `${e.role || `#${ei + 1}`} · ${bi + 1}`});
      }
      if (!/[.!?…]$/.test(txt) || /^[a-zà-ÿ]/.test(txt)) {
        grammar.push({id: 'punct', stage: 'experience', fix: 'punct', detail: txt.slice(0, 42)});
      }
    });
  });

  const bullets = data.experience.flatMap((e) => e.bullets).filter((x) => x.trim());
  const wording: CvIssue[] = [];
  const summaryLen = data.summary.trim().length;
  if (summaryLen < 50) wording.push({id: 'summary', stage: 'summary', fix: 'summary'});
  else if (summaryLen > 400) wording.push({id: 'summaryLong', stage: 'summary'});
  const nonVerb = bullets.filter((x) => !ACTION_VERBS.has(firstWord(x)));
  if (nonVerb.length) {
    wording.push({id: 'verbs', stage: 'experience', fix: 'verbs', detail: String(nonVerb.length)});
  }
  const metricCount = bullets.filter((x) => METRIC_RE.test(x)).length;
  if (bullets.length && metricCount / bullets.length < 0.3) {
    wording.push({id: 'metrics', stage: 'experience', detail: `${metricCount}/${bullets.length}`});
  }
  if (bullets.length < 3) wording.push({id: 'fewBullets', stage: 'experience', detail: String(bullets.length)});

  const skills: CvIssue[] = [];
  if (data.skills.length < 5) skills.push({id: 'skills', stage: 'skills', fix: 'skills', detail: String(data.skills.length)});
  if (data.skills.length > 20) skills.push({id: 'skillCap', stage: 'skills'});

  const sections: CvIssue[] = [];
  if (!data.experience.length) {
    sections.push({id: 'noExp', stage: 'experience'});
  } else {
    const undated = data.experience.filter((e) => !(e.start && (e.end || e.current))).length;
    if (undated) sections.push({id: 'dates', stage: 'experience', detail: String(undated)});
    const empty = data.experience.filter((e) => !e.bullets.some((x) => x.trim())).length;
    if (empty) sections.push({id: 'emptyExp', stage: 'experience', detail: String(empty)});
  }
  if (!data.education.length) sections.push({id: 'noEdu', stage: 'education'});

  return [
    {id: 'contact', issues: contact},
    {id: 'grammar', issues: grammar},
    {id: 'wording', issues: wording},
    {id: 'skills', issues: skills},
    {id: 'sections', issues: sections},
  ].filter((g) => g.issues.length > 0);
}

export function countIssues(groups: IssueGroup[]): number {
  return groups.reduce((n, g) => n + g.issues.length, 0);
}

/** Deep-copies `data`, applies one safe auto-fix, returns it + the number of changes. */
export function applyFix(data: CvData, kind: FixKind): {data: CvData; count: number} {
  const d: CvData = JSON.parse(JSON.stringify(data));
  let count = 0;
  switch (kind) {
    case 'spaces': {
      (Object.keys(d.basics) as (keyof typeof d.basics)[]).forEach((k) => {
        const v = d.basics[k];
        if (typeof v === 'string' && v && squeeze(v) !== v) {
          (d.basics as Record<string, unknown>)[k] = squeeze(v);
          count++;
        }
      });
      if (d.summary && squeeze(d.summary) !== d.summary) {
        d.summary = squeeze(d.summary);
        count++;
      }
      const squeezeRows = (rows: Record<string, unknown>[], fields: string[]) => {
        rows.forEach((r) =>
          fields.forEach((f) => {
            const v = r[f];
            if (typeof v === 'string' && v && squeeze(v) !== v) {
              r[f] = squeeze(v);
              count++;
            }
          }),
        );
      };
      d.experience.forEach((e) => {
        squeezeRows([e as unknown as Record<string, unknown>], ['company', 'role', 'start', 'end']);
        e.bullets = e.bullets.map((bl) => {
          const nv = squeeze(bl);
          if (nv !== bl) count++;
          return nv;
        });
      });
      d.education.forEach((e) => squeezeRows([e as unknown as Record<string, unknown>], ['school', 'degree', 'start', 'end']));
      d.skills = d.skills.map((s) => {
        const nv = squeeze(s);
        if (nv !== s) count++;
        return nv;
      });
      break;
    }
    case 'punct': {
      d.experience.forEach((e) => {
        e.bullets = e.bullets.map((bl) => {
          const txt = bl.trim();
          if (!txt) return bl;
          let nv = txt;
          if (/^[a-zà-ÿ]/.test(nv)) nv = nv[0].toUpperCase() + nv.slice(1);
          if (!/[.!?…]$/.test(nv)) nv += '.';
          if (nv !== bl) count++;
          return nv;
        });
      });
      break;
    }
    case 'verbs': {
      d.experience.forEach((e) => {
        e.bullets = e.bullets.map((bl) => {
          const txt = bl.trim();
          if (!txt || ACTION_VERBS.has(firstWord(txt))) return bl;
          count++;
          return generateBullet(txt);
        });
      });
      break;
    }
    case 'summary': {
      if (d.summary.trim().length < 50) {
        d.summary = generateSummary(d.basics.headline, d.skills);
        count = 1;
      }
      break;
    }
    case 'skills': {
      const have = new Set(d.skills.map((s) => s.toLowerCase()));
      for (const s of suggestSkills(d.basics.headline, d.skills)) {
        if (d.skills.length >= 6) break;
        if (!have.has(s.toLowerCase())) {
          d.skills.push(s);
          have.add(s.toLowerCase());
          count++;
        }
      }
      break;
    }
  }
  return {data: d, count};
}

/** Chains several auto-fixes over the same copy. */
export function applyFixes(data: CvData, kinds: FixKind[]): {data: CvData; count: number} {
  let d = data;
  let count = 0;
  for (const k of kinds) {
    const r = applyFix(d, k);
    d = r.data;
    count += r.count;
  }
  return {data: d, count};
}
