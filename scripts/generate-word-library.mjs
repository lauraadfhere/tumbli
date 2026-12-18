/**
 * Generates 1000 ready-made Word (.docx) CV templates with varied styles.
 * Output: public/WORDTEMPLATES/library/*.docx + catalog.json
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
  UnderlineType,
} from 'docx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, '..', 'public', 'WORDTEMPLATES', 'library');
const CATALOG_PATH = path.join(OUT_DIR, 'catalog.json');
const SRC_CATALOG_PATH = path.join(__dirname, '..', 'src', 'data', 'word-library-catalog.json');
const TOTAL = 1000;

const LAYOUTS = [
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
];

const INDUSTRIES = [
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
];

const LEVELS = ['Junior', 'Mid', 'Senior', 'Lead', 'Executive'];

const ACCENTS = [
  {id: 'ink', hex: '18181B', name: 'Ink'},
  {id: 'yellow', hex: 'D4A800', name: 'Gold'},
  {id: 'teal', hex: '0F766E', name: 'Teal'},
  {id: 'navy', hex: '1E3A5F', name: 'Navy'},
  {id: 'burgundy', hex: '7F1D1D', name: 'Burgundy'},
  {id: 'forest', hex: '166534', name: 'Forest'},
  {id: 'slate', hex: '475569', name: 'Slate'},
  {id: 'violet', hex: '5B21B6', name: 'Violet'},
  {id: 'copper', hex: '9A3412', name: 'Copper'},
  {id: 'charcoal', hex: '27272A', name: 'Charcoal'},
];

const FONTS = [
  {id: 'calabri', name: 'Calibri'},
  {id: 'georgia', name: 'Georgia'},
  {id: 'arial', name: 'Arial'},
  {id: 'cambria', name: 'Cambria'},
  {id: 'garamond', name: 'Garamond'},
];

const PERSONAS = [
  {
    name: 'Alex Morgan',
    headline: 'Product-minded professional',
    email: 'alex.morgan@email.com',
    phone: '+1 (415) 555-0142',
    location: 'San Francisco, CA',
  },
  {
    name: 'Sam Rivera',
    headline: 'Results-driven specialist',
    email: 'sam.rivera@email.com',
    phone: '+44 20 7946 0958',
    location: 'London, UK',
  },
  {
    name: 'Jordan Lee',
    headline: 'Cross-functional leader',
    email: 'jordan.lee@email.com',
    phone: '+33 1 42 68 53 00',
    location: 'Paris, FR',
  },
  {
    name: 'Casey Nguyen',
    headline: 'Hands-on builder',
    email: 'casey.nguyen@email.com',
    phone: '+1 (646) 555-0199',
    location: 'New York, NY',
  },
  {
    name: 'Riley Okonkwo',
    headline: 'Customer-obsessed operator',
    email: 'riley.okonkwo@email.com',
    phone: '+49 30 123456',
    location: 'Berlin, DE',
  },
];

function pick(arr, i) {
  return arr[i % arr.length];
}

function sectionTitle(text, accent, font, layout) {
  const underline =
    layout === 'minimal' || layout === 'modern'
      ? {type: UnderlineType.SINGLE, color: accent.hex}
      : undefined;
  return new Paragraph({
    spacing: {before: layout === 'compact' ? 160 : 280, after: 120},
    border:
      layout === 'classic' || layout === 'executive'
        ? {
            bottom: {style: BorderStyle.SINGLE, size: 12, color: accent.hex, space: 4},
          }
        : undefined,
    children: [
      new TextRun({
        text: text.toUpperCase(),
        bold: true,
        size: layout === 'executive' ? 22 : 20,
        font: font.name,
        color: accent.hex,
        underline,
      }),
    ],
  });
}

function bodyPara(text, font, opts = {}) {
  return new Paragraph({
    spacing: {after: opts.after ?? 80},
    alignment: opts.align,
    children: [
      new TextRun({
        text,
        size: opts.size ?? 20,
        font: font.name,
        color: opts.color ?? '3F3F46',
        bold: opts.bold,
        italics: opts.italics,
      }),
    ],
  });
}

function bullet(text, font) {
  return new Paragraph({
    spacing: {after: 40},
    indent: {left: 360},
    children: [
      new TextRun({text: '•  ', size: 20, font: font.name, color: '18181B'}),
      new TextRun({text, size: 20, font: font.name, color: '3F3F46'}),
    ],
  });
}

function buildDoc({id, layout, industry, level, accent, font, persona}) {
  const titleSize = layout === 'creative' ? 56 : layout === 'minimal' ? 44 : 48;
  const summary = `${level}-level ${industry} professional with a track record of shipping clear work, collaborating across teams, and measuring outcomes. This Tumbli template (${layout} / ${accent.name}) is ready to personalize.`;

  const header = [
    new Paragraph({
      alignment: layout === 'centered' || layout === 'creative' ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: {after: 60},
      children: [
        new TextRun({
          text: persona.name,
          bold: true,
          size: titleSize,
          font: font.name,
          color: layout === 'sidebar' ? accent.hex : '18181B',
        }),
      ],
    }),
    new Paragraph({
      alignment: layout === 'creative' ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: {after: 40},
      children: [
        new TextRun({
          text: `${level} ${industry} · ${persona.headline}`,
          size: 22,
          font: font.name,
          color: accent.hex,
          bold: layout !== 'minimal',
        }),
      ],
    }),
    new Paragraph({
      alignment: layout === 'creative' ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: {after: 200},
      children: [
        new TextRun({
          text: `${persona.email}  ·  ${persona.phone}  ·  ${persona.location}`,
          size: 18,
          font: font.name,
          color: '71717A',
        }),
      ],
    }),
  ];

  const experienceRole =
    level === 'Executive'
      ? `VP of ${industry}`
      : level === 'Lead'
        ? `Lead ${industry} Manager`
        : level === 'Senior'
          ? `Senior ${industry} Specialist`
          : level === 'Mid'
            ? `${industry} Specialist`
            : `${industry} Associate`;

  const children = [
    ...header,
    sectionTitle('Summary', accent, font, layout),
    bodyPara(summary, font, {after: 120}),
    sectionTitle('Experience', accent, font, layout),
    bodyPara(experienceRole, font, {bold: true, size: 22, color: '18181B', after: 20}),
    bodyPara('Tumbli Sample Co.  ·  2021 — Present', font, {italics: true, size: 18, after: 60}),
    bullet(`Owned end-to-end ${industry.toLowerCase()} initiatives with measurable impact.`, font),
    bullet('Partnered with cross-functional stakeholders to ship on time.', font),
    bullet('Documented processes and mentored teammates on quality standards.', font),
    bodyPara(`${industry} Analyst`, font, {bold: true, size: 22, color: '18181B', after: 20}),
    bodyPara('Northwind Labs  ·  2018 — 2021', font, {italics: true, size: 18, after: 60}),
    bullet('Built reusable playbooks adopted by the wider team.', font),
    bullet('Improved reporting cadence and reduced handoff friction.', font),
    sectionTitle('Education', accent, font, layout),
    bodyPara('B.A. / B.Sc. — Relevant Field', font, {bold: true, size: 22, color: '18181B', after: 20}),
    bodyPara('State University  ·  2014 — 2018', font, {italics: true, size: 18, after: 120}),
    sectionTitle('Skills', accent, font, layout),
    bodyPara(
      `${industry} strategy · Communication · Stakeholder management · Tools & analytics · ${layout} presentation`,
      font,
      {after: 80}
    ),
  ];

  if (layout === 'academic' || layout === 'technical') {
    children.push(
      sectionTitle(layout === 'academic' ? 'Publications' : 'Projects', accent, font, layout),
      bodyPara(
        layout === 'academic'
          ? 'Selected papers and talks available on request — replace with your own citations.'
          : 'Project Alpha — shipped a production feature used by 10k+ users monthly.',
        font
      )
    );
  }

  children.push(
    new Paragraph({
      spacing: {before: 360},
      children: [
        new TextRun({
          text: `Tumbli template ${id} · ${layout} · ${accent.name} · ${font.name}`,
          size: 14,
          font: font.name,
          color: 'A1A1AA',
          italics: true,
        }),
      ],
    })
  );

  return new Document({
    creator: 'Tumbli',
    title: `Tumbli CV — ${persona.name} (${layout})`,
    description: `Ready-made ${level} ${industry} CV template`,
    styles: {
      default: {
        document: {
          styles: [
            {
              id: 'Normal',
              run: {font: font.name, size: 20},
            },
          ],
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: layout === 'compact' ? 720 : 1008,
              right: layout === 'sidebar' ? 720 : 1008,
              bottom: layout === 'compact' ? 720 : 1008,
              left: layout === 'sidebar' ? 1440 : 1008,
            },
          },
        },
        children,
      },
    ],
  });
}

async function main() {
  fs.mkdirSync(OUT_DIR, {recursive: true});
  const catalog = [];
  const started = Date.now();
  console.log(`Generating ${TOTAL} Word CV templates → ${OUT_DIR}`);

  for (let i = 1; i <= TOTAL; i++) {
    const id = `cv-${String(i).padStart(4, '0')}`;
    const layout = pick(LAYOUTS, i);
    const industry = pick(INDUSTRIES, Math.floor((i - 1) / LAYOUTS.length));
    const level = pick(LEVELS, i * 3);
    const accent = pick(ACCENTS, i * 7);
    const font = pick(FONTS, i * 11);
    const persona = pick(PERSONAS, i * 13);
    const name = `${level} ${industry} — ${layout.charAt(0).toUpperCase() + layout.slice(1)}`;
    const file = `${id}.docx`;
    const doc = buildDoc({id, layout, industry, level, accent, font, persona});
    const buf = await Packer.toBuffer(doc);
    fs.writeFileSync(path.join(OUT_DIR, file), buf);

    catalog.push({
      id,
      name,
      layout,
      industry,
      level,
      accent: accent.id,
      accentHex: `#${accent.hex}`,
      font: font.id,
      persona: persona.name,
      file: `/WORDTEMPLATES/library/${file}`,
      engineTemplate: layout === 'sidebar' || layout === 'creative' ? 'modern' : layout === 'minimal' || layout === 'compact' ? 'minimal' : layout === 'executive' || layout === 'academic' ? 'serif' : layout === 'technical' ? 'onyx' : 'classic',
    });

    if (i % 100 === 0 || i === TOTAL) {
      const elapsed = ((Date.now() - started) / 1000).toFixed(1);
      console.log(`  ${i}/${TOTAL} (${elapsed}s)`);
    }
  }

  const payload = JSON.stringify({generatedAt: new Date().toISOString(), count: catalog.length, items: catalog}, null, 2);
  fs.writeFileSync(CATALOG_PATH, payload);
  fs.mkdirSync(path.dirname(SRC_CATALOG_PATH), {recursive: true});
  fs.writeFileSync(SRC_CATALOG_PATH, payload);
  console.log(`Done. Catalog: ${CATALOG_PATH}`);
  console.log(`Src catalog: ${SRC_CATALOG_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
