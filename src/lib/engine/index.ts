/**
 * ATS engine — 5-stage deterministic pipeline.
 *   1. ingest   → file → text + layout diagnostics
 *   2. segment  → text → labeled sections
 *   3. extract  → sections → entities (NER)
 *   4. match    → entities × JD → component scores
 *   5. score    → weighted composite + actionable feedback
 *
 * Weights: 40% keyword, 30% semantic, 15% format, 15% experience fit.
 * All deterministic — no LLM in the scoring path, results reproducible.
 */
import {ingestFile, type IngestResult} from './ingest';
import {segmentSections, type Section} from './segment';
import {extractEntities, type Entities} from './extract';
import {profileJd, matchJob, type JdProfile, type MatchResult} from './match';

export interface EngineReport {
  ingestion: IngestResult;
  sections: Section[];
  entities: Entities;
  jd: JdProfile | null;
  match: MatchResult | null;
  formatScore: number;
  components: {keyword: number; semantic: number; format: number; experience: number};
  score: number;
  feedback: {severity: 'high' | 'medium' | 'low'; key: string; detail?: string}[];
  stageMs: {ingest: number; segment: number; extract: number; match: number; total: number};
}

const WEIGHTS = {keyword: 0.4, semantic: 0.3, format: 0.15, experience: 0.15};

const ISSUE_PENALTY: Record<string, number> = {
  columns: 30, tables: 15, scanned: 25, ocr: 5, headerFooter: 8, fonts: 12, short: 35,
};

export async function analyze(file: File, jdText: string): Promise<EngineReport> {
  const t0 = performance.now();

  // 1 — ingest
  const ingestion = await ingestFile(file);
  const t1 = performance.now();

  // 2 — segment
  const sections = segmentSections(ingestion.text);
  const t2 = performance.now();

  // 3 — extract
  const entities = extractEntities(sections, ingestion.text);
  const t3 = performance.now();

  // format score from layout diagnostics
  const formatScore = Math.max(
    0,
    100 - ingestion.issues.reduce((s, i) => s + (ISSUE_PENALTY[i.id] ?? 10), 0),
  );

  // 4 — match (only when a JD is provided)
  const jd = jdText.trim().length > 30 ? profileJd(jdText) : null;
  const match = jd ? matchJob(jd, ingestion.text, entities) : null;
  const t4 = performance.now();

  // 5 — composite + feedback
  const baseFormat = formatScore;
  const components = {
    keyword: match?.keywordScore ?? (entities.skills.length >= 5 ? 70 : entities.skills.length * 12),
    semantic: match?.semanticScore ?? (sections.length >= 3 ? 70 : 45),
    format: baseFormat,
    experience: match?.experienceScore ?? (entities.yearsOfExperience >= 1 ? 75 : 50),
  };
  const score = Math.round(
    components.keyword * WEIGHTS.keyword +
      components.semantic * WEIGHTS.semantic +
      components.format * WEIGHTS.format +
      components.experience * WEIGHTS.experience,
  );

  const feedback: EngineReport['feedback'] = [];
  for (const issue of ingestion.issues) {
    feedback.push({severity: issue.severity, key: `issue_${issue.id}`});
  }
  if (match?.missing.length) {
    feedback.push({severity: 'high', key: 'missingSkills', detail: match.missing.slice(0, 6).join(', ')});
  }
  if (match && match.experienceScore < 60) feedback.push({severity: 'medium', key: 'expGap'});
  if (!entities.email) feedback.push({severity: 'high', key: 'noEmail'});
  if (!entities.titles.length) feedback.push({severity: 'medium', key: 'noTitle'});
  if (!sections.some((s) => s.kind === 'skills')) feedback.push({severity: 'medium', key: 'noSkillsSection'});
  if (!sections.some((s) => s.kind === 'experience')) feedback.push({severity: 'high', key: 'noExpSection'});
  if (sections.filter((s) => s.confidence < 0.4).length > 1) feedback.push({severity: 'low', key: 'weakSections'});
  if (!feedback.length) feedback.push({severity: 'low', key: 'allGood'});

  const t5 = performance.now();
  return {
    ingestion,
    sections,
    entities,
    jd,
    match,
    formatScore,
    components,
    score,
    feedback,
    stageMs: {
      ingest: Math.round(t1 - t0),
      segment: Math.round(t2 - t1),
      extract: Math.round(t3 - t2),
      match: Math.round(t4 - t3),
      total: Math.round(t5 - t0),
    },
  };
}

export type {Section, Entities, IngestResult, MatchResult, JdProfile};
