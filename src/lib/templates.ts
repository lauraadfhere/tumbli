import Parse from '@/lib/parse';
import {CV_TEMPLATES, type CvTemplate} from '@/lib/cv';

export type TemplateMeta = {
  id: CvTemplate;
  /** i18n key suffix for the display name */
  key: string;
  /** Optional ready-made Word reference file served from /public */
  docx?: string;
  /** Fallback display count when no Template rows exist yet */
  users: string;
  accent: string;
};

export const TEMPLATE_REGISTRY: TemplateMeta[] = [
  {id: 'classic', key: 'classic', docx: '/WORDTEMPLATES/cv-classic.docx', users: '98K', accent: '#18181b'},
  {id: 'modern', key: 'modern', users: '158K', accent: '#027564'},
  {id: 'minimal', key: 'minimal', users: '76K', accent: '#525252'},
  {id: 'serif', key: 'serif', docx: '/WORDTEMPLATES/cv-serif.docx', users: '135K', accent: '#7c2d12'},
];

export const TEMPLATE_IDS: readonly CvTemplate[] = CV_TEMPLATES;

/** Bump the real "N users chose this template" counter — fire-and-forget on CV create. */
export async function incrementTemplateUsage(templateId: string) {
  try {
    const q = new Parse.Query('Template').equalTo('key', templateId).limit(1);
    const row = await q.first();
    if (row) {
      row.increment('usageCount');
      await row.save();
    } else {
      const t = new Parse.Object('Template');
      t.set('key', templateId);
      t.set('name', templateId);
      t.set('category', 'cv');
      t.set('usageCount', 1);
      t.set('active', true);
      const acl = new Parse.ACL();
      acl.setPublicReadAccess(true);
      t.setACL(acl);
      await t.save();
    }
  } catch {
    // non-critical — never block CV creation
  }
}

/** Read real usage counts keyed by template id. */
export async function fetchTemplateUsage(): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  try {
    const rows = await new Parse.Query('Template').equalTo('category', 'cv').limit(50).find();
    for (const r of rows) {
      map.set(r.get('key') as string, (r.get('usageCount') as number) ?? 0);
    }
  } catch {
    // public CLP — ignore
  }
  return map;
}
