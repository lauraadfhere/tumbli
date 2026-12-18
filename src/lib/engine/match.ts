/**
 * Stage 4 — Job-description matching.
 *  - Keyword score: BM25-style ranking of JD-required terms against the CV,
 *    with stemming-lite normalization and synonym mapping ("JS" → JavaScript).
 *  - Semantic score: term-graph vectors — canonicalized skill/concept vectors
 *    compared by cosine similarity (deterministic stand-in for embeddings).
 *  - Experience fit: required years vs computed years + seniority alignment.
 */
import {SKILL_ALIASES, SYNONYMS, extractSkills, type Entities} from './extract';

export interface JdProfile {
  requiredSkills: string[];   // canonical taxonomy terms found in the JD
  allTerms: string[];         // normalized significant terms
  requiredYears: number | null;
  requiredSeniority: 'junior' | 'mid' | 'senior' | 'lead' | 'unknown';
  jdTitle: string;
}

export interface MatchResult {
  keywordScore: number;      // 0..100 — BM25-weighted coverage of JD terms
  semanticScore: number;     // 0..100 — cosine over term-graph vectors
  experienceScore: number;   // 0..100 — years + seniority fit
  matched: string[];         // canonical skills present in both
  missing: string[];         // JD-required skills absent from CV
  keywordDetails: {term: string; weight: number; hit: boolean}[];
}

const STOPWORDS = new Set(
  'the a an and or of to in for on with at by is are was were be been will would can could should may might must we you they our your their this that from as about into over under between within who whom which what when where how why not no yes do does did done have has had its it s'.split(' '),
);

const YEARS_REQ_RE = /(\d{1,2})\s*\+?\s*(?:years?|yrs?|ans|años|jahren|سنوات)/i;

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/ci\/cd/g, ' cicd ')
    .replace(/[^a-z0-9+#.\s/-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => SYNONYMS[w] ?? w)
    .flatMap((w) => w.split(' '))
    .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w))
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

export function profileJd(jd: string): JdProfile {
  const lines = jd.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const requiredSkills = extractSkills(jd);
  const allTerms = [...new Set(tokenize(jd))];
  const requiredYears = Number(jd.match(YEARS_REQ_RE)?.[1] ?? '') || null;

  let requiredSeniority: JdProfile['requiredSeniority'] = 'unknown';
  if (/\b(intern|junior|entry[- ]level|graduate|jr\.?)\b/i.test(jd)) requiredSeniority = 'junior';
  else if (/\b(head|lead|principal|director|staff|architect|manager)\b/i.test(jd)) requiredSeniority = 'lead';
  else if (/\b(senior|sr\.?|expert)\b/i.test(jd)) requiredSeniority = 'senior';
  else if (/\b(mid|intermediate)\b/i.test(jd)) requiredSeniority = 'mid';

  // title: first short line or "<Title> | <Company>" style
  let jdTitle = '';
  const headLine = lines[0] ?? '';
  const m = headLine.match(/^([A-ZÀ-Þ][\w /()-]{3,50})/u);
  if (m && headLine.length < 70) jdTitle = m[1].trim();

  return {requiredSkills, allTerms, requiredYears, requiredSeniority, jdTitle};
}

/**
 * BM25-flavored keyword score.
 * The corpus is implicit: a JD term is "document-frequent" when it is a common
 * skill (df high → low idf) and rare when it's a niche tool (df low → high idf).
 * Score = weighted coverage of JD terms present in the CV text.
 */
const COMMON_TERMS = new Set([
  'communication', 'teamwork', 'management', 'excel', 'leadership', 'sales',
  'project', 'marketing', 'english', 'experience', 'skill', 'work', 'team',
]);

function idf(term: string): number {
  const canon = SKILL_ALIASES.get(term.toLowerCase());
  if (canon) return COMMON_TERMS.has(term.toLowerCase()) ? 1.5 : 4;   // taxonomy term — rare in corpus
  if (COMMON_TERMS.has(term.toLowerCase())) return 1;                // very common
  if (term.length <= 3) return 2.5;                                  // abbreviations
  return 2;                                                        // generic meaningful term
}

function termInCv(term: string, cvText: string, cvSkills: Set<string>): boolean {
  const canon = SKILL_ALIASES.get(term.toLowerCase());
  if (canon) return cvSkills.has(canon);
  return new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(cvText);
}

/** Term-graph: expand each token to its concept cluster (canonical + neighbors). */
const CONCEPT_CLUSTERS: string[][] = [
  ['frontend', 'react', 'javascript', 'typescript', 'css', 'html', 'ui', 'next.js'],
  ['backend', 'node.js', 'api', 'rest', 'sql', 'database', 'server'],
  ['devops', 'docker', 'kubernetes', 'ci cd', 'aws', 'terraform', 'linux'],
  ['data', 'analytics', 'sql', 'python', 'pandas', 'power bi', 'tableau', 'etl'],
  ['design', 'figma', 'ux', 'ui', 'prototyping', 'user research', 'accessibility'],
  ['marketing', 'seo', 'content', 'social media', 'google analytics', 'email'],
  ['management', 'agile', 'scrum', 'jira', 'stakeholder', 'roadmap'],
];

function conceptVector(tokens: string[], skills: string[]): Map<string, number> {
  const v = new Map<string, number>();
  const bump = (k: string, w: number) => v.set(k, (v.get(k) ?? 0) + w);
  for (const t of tokens) bump(t, 1);
  for (const s of skills) bump(s.toLowerCase(), 3);            // skills weigh more
  // cluster expansion: if ≥2 cluster terms present, add the cluster hub
  for (const cl of CONCEPT_CLUSTERS) {
    const hits = cl.filter((c) => v.has(c) || skills.some((s) => s.toLowerCase() === c)).length;
    if (hits >= 2) for (const c of cl) bump(c, 0.5);
  }
  return v;
}

function cosine(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0, na = 0, nb = 0;
  for (const [, x] of a) na += x * x;
  for (const [k, y] of b) {
    nb += y * y;
    const x = a.get(k);
    if (x) dot += x * y;
  }
  return na && nb ? dot / (Math.sqrt(na) * Math.sqrt(nb)) : 0;
}

const SENIORITY_RANK = {junior: 0, mid: 1, senior: 2, lead: 3, unknown: 1};

export function matchJob(
  jd: JdProfile,
  cvText: string,
  entities: Entities,
): MatchResult {
  const cvTokens = tokenize(cvText);
  const cvSkills = new Set(entities.skills);

  // --- keyword: weighted coverage ---
  const jdTerms = new Set([...jd.allTerms, ...jd.requiredSkills]);
  const details: MatchResult['keywordDetails'] = [];
  let got = 0, total = 0;
  for (const term of jdTerms) {
    const w = idf(term);
    const hit = termInCv(term, cvText, cvSkills);
    details.push({term, weight: Math.round(w * 10) / 10, hit});
    total += w;
    if (hit) got += w;
  }
  const keywordScore = total ? Math.round((got / total) * 100) : 50;

  // --- semantic: cosine over term-graph vectors ---
  const cvVec = conceptVector(cvTokens, entities.skills);
  const jdVec = conceptVector(jd.allTerms, jd.requiredSkills);
  const semanticScore = Math.round(Math.min(1, cosine(cvVec, jdVec) * 1.6) * 100); // scaled — lexical cosine underestimates

  // --- experience fit ---
  let experienceScore = 60; // neutral when JD gives no requirement
  const reasons: number[] = [];
  if (jd.requiredYears !== null) {
    const ratio = entities.yearsOfExperience / Math.max(1, jd.requiredYears);
    reasons.push(Math.min(1, ratio) * 100);
  }
  if (jd.requiredSeniority !== 'unknown') {
    const gap = SENIORITY_RANK[entities.seniority] - SENIORITY_RANK[jd.requiredSeniority];
    reasons.push(gap >= 0 ? 100 : 100 + gap * 30); // one level short = 70, two = 40
  }
  if (jd.jdTitle && entities.titles.length) {
    const jt = new Set(tokenize(jd.jdTitle));
    const best = Math.max(
      ...entities.titles.map((t) => {
        const tt = tokenize(t);
        return tt.filter((x) => jt.has(x)).length / Math.max(1, jt.size);
      }),
    );
    reasons.push(Math.round(best * 100));
  }
  if (reasons.length) experienceScore = Math.round(reasons.reduce((a, b) => a + b, 0) / reasons.length);

  const matched = jd.requiredSkills.filter((s) => cvSkills.has(s));
  const missing = jd.requiredSkills.filter((s) => !cvSkills.has(s));

  return {
    keywordScore,
    semanticScore,
    experienceScore,
    matched,
    missing,
    keywordDetails: details.sort((a, b) => b.weight - a.weight).slice(0, 14),
  };
}
