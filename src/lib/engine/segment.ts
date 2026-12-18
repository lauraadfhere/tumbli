/**
 * Stage 2 — Section segmentation.
 * Splits raw text into labeled blocks: contact, summary, experience,
 * education, skills, plus optional (projects, certifications, languages,
 * references). Heading rules first; unlabeled blocks get classified by
 * keyword voting (a small per-line classifier).
 */

export type SectionKind =
  | 'contact' | 'summary' | 'experience' | 'education'
  | 'skills' | 'projects' | 'certifications' | 'languages' | 'references' | 'other';

export interface Section {
  kind: SectionKind;
  lines: string[];
  confidence: number; // 0..1
}

const HEADING_RULES: {kind: SectionKind; re: RegExp}[] = [
  {kind: 'summary', re: /^(professional\s+)?(summary|profile|objective|about(\s+me)?|resumen|profil|résumé|zusammenfassung|الملخص|نبذة)\b/i},
  {kind: 'experience', re: /^(work\s+|employment\s+)?(experience|employment|work history|career|expérience|experiencia|berufserfahrung|الخبرة|الخبرات)\b/i},
  {kind: 'education', re: /^(education|academic|formation|educación|ausbildung|studium|qualifications?|التعليم|المؤهلات)\b/i},
  {kind: 'skills', re: /^((technical|core|key|top)\s+)?(skills|compétences|habilidades|kenntnisse|fähigkeiten|competencies|expertise|المهارات)\b/i},
  {kind: 'projects', re: /^(projects?|projets?|proyectos?|projekte|المشاريع)\b/i},
  {kind: 'certifications', re: /^(certifications?|certificates?|licenses?|credentials|zertifikate|certificaciones|الشهادات)\b/i},
  {kind: 'languages', re: /^(languages?|langues|idiomas|sprachen|اللغات)\b/i},
  {kind: 'references', re: /^(references?|références|referencias|referenzen|المراجع)\b/i},
];

/** Keyword votes used when a block has no heading. */
const CLASSIFIER: {kind: SectionKind; words: RegExp}[] = [
  {kind: 'experience', words: /\b(led|managed|developed|built|launched|team|responsible|reports? to|kpi|quarter|promoted)\b|\d{4}\s*[-–—]/i},
  {kind: 'education', words: /\b(university|college|bachelor|master|b\.?sc|m\.?sc|phd|mba|gpa|thesis|diploma|degree)\b/i},
  {kind: 'skills', words: /\b(proficient|skilled|expert|fluent in|tools?:|stack:)\b/i},
  {kind: 'projects', words: /\b(github\.com|built|repo|deployed|demo)\b/i},
  {kind: 'languages', words: /\b(native|fluent|bilingual|c1|c2|b2|a2|english|spanish|french|german|arabic)\b/i},
  {kind: 'contact', words: /@|linkedin\.com|\+?\d[\d\s().-]{6,}/i},
];

function isHeading(line: string): SectionKind | null {
  const s = line.trim().replace(/[:：]\s*$/, '');
  if (s.length > 42) return null;
  for (const {kind, re} of HEADING_RULES) if (re.test(s)) return kind;
  return null;
}

function classify(lines: string[]): {kind: SectionKind; confidence: number} {
  const votes = new Map<SectionKind, number>();
  for (const {kind, words} of CLASSIFIER) {
    const hits = lines.filter((l) => words.test(l)).length;
    if (hits) votes.set(kind, hits);
  }
  const best = [...votes.entries()].sort((a, b) => b[1] - a[1])[0];
  if (!best) return {kind: 'other', confidence: 0.2};
  return {kind: best[0], confidence: Math.min(1, best[1] / Math.max(2, lines.length * 0.4))};
}

export function segmentSections(text: string): Section[] {
  const rawLines = text.split(/\r?\n/).map((l) => l.trim());
  const lines = rawLines.filter(Boolean);
  const sections: Section[] = [];
  let current: {kind: SectionKind; lines: string[]; confident: boolean} = {kind: 'contact', lines: [], confident: true};

  const flush = () => {
    if (!current.lines.length) return;
    let kind = current.kind;
    let confidence = current.confident ? 0.95 : 0;
    if (!current.confident) {
      const c = classify(current.lines);
      kind = c.kind;
      confidence = c.confidence;
    }
    const existing = sections.find((s) => s.kind === kind);
    if (existing) {
      existing.lines.push(...current.lines);
      existing.confidence = Math.max(existing.confidence, confidence);
    } else {
      sections.push({kind, lines: [...current.lines], confidence});
    }
    current.lines = [];
  };

  for (const line of lines) {
    const heading = isHeading(line);
    if (heading) {
      flush();
      current = {kind: heading, lines: [], confident: true};
    } else {
      current.lines.push(line);
      // big unlabeled block: re-classify at paragraph gaps is already handled by heading hits
    }
  }
  flush();

  // blocks left under 'contact' that are long were probably mislabeled → classify them
  for (const s of sections) {
    if (s.kind === 'contact' && s.lines.length > 6) {
      const c = classify(s.lines);
      if (c.kind !== 'contact' && c.confidence > 0.5) {
        s.kind = c.kind;
        s.confidence = c.confidence;
      }
    }
  }
  return sections;
}
