import catalogJson from '@/data/word-library-catalog.json';

export type WordLibraryItem = {
  id: string;
  name: string;
  layout: string;
  industry: string;
  level: string;
  accent: string;
  accentHex: string;
  font: string;
  persona: string;
  file: string;
  engineTemplate: string;
};

export type WordLibraryCatalog = {
  generatedAt: string;
  count: number;
  items: WordLibraryItem[];
};

export const WORD_LIBRARY = catalogJson as WordLibraryCatalog;

export const WORD_LAYOUTS = [
  'classic',
  'modern',
  'minimal',
  'executive',
  'creative',
  'sidebar',
  'timeline',
  'academic',
  'technical',
  'compact',
] as const;

export const WORD_INDUSTRIES = [
  'Engineering',
  'Design',
  'Marketing',
  'Finance',
  'Healthcare',
  'Sales',
  'Education',
  'Operations',
  'Product',
  'Data',
  'Legal',
  'HR',
  'Customer Success',
  'DevOps',
  'Research',
  'Consulting',
  'Hospitality',
  'Logistics',
  'Media',
  'Nonprofit',
] as const;

export function filterWordLibrary(opts: {
  q?: string;
  layout?: string;
  industry?: string;
  level?: string;
}): WordLibraryItem[] {
  const q = opts.q?.trim().toLowerCase() ?? '';
  return WORD_LIBRARY.items.filter((item) => {
    if (opts.layout && opts.layout !== 'all' && item.layout !== opts.layout) return false;
    if (opts.industry && opts.industry !== 'all' && item.industry !== opts.industry) return false;
    if (opts.level && opts.level !== 'all' && item.level !== opts.level) return false;
    if (!q) return true;
    return `${item.name} ${item.layout} ${item.industry} ${item.level} ${item.persona}`
      .toLowerCase()
      .includes(q);
  });
}
