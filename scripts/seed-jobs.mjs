// Seeds ~100 rich jobs + companies into Back4App via master key.
// Idempotent: skips jobs whose dedupeHash already exists.
// Run: node scripts/seed-jobs.mjs
import {readFileSync} from 'node:fs';

const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
);

const PARSE = env.NEXT_PUBLIC_PARSE_SERVER_URL;
const APP = env.NEXT_PUBLIC_PARSE_APP_ID;
const REST = env.PARSE_REST_API_KEY;
const MASTER = env.PARSE_MASTER_KEY;

const HEADERS = {
  'X-Parse-Application-Id': APP,
  'X-Parse-REST-API-Key': REST,
  'X-Parse-Master-Key': MASTER,
  'Content-Type': 'application/json',
};

// ---------- Companies ----------
const COMPANIES = [
  ['TechNova Solutions', 'technova.io', '51-200', 'SaaS platform for document workflows.'],
  ['Brightline', 'brightline.co', '11-50', 'B2B marketing and analytics suite.'],
  ['Nordwind Labs', 'nordwind.dev', '51-200', 'Consumer apps and design systems studio.'],
  ['Atlas Freight', 'atlasfreight.com', '201-500', 'Logistics and freight marketplace.'],
  ['MediCare Plus', 'medicareplus.health', '500+', 'Digital health and clinic network.'],
  ['FinEdge', 'finedge.finance', '51-200', 'Modern accounting and treasury software.'],
  ['UrbanNest', 'urbannest.homes', '11-50', 'PropTech rentals and smart-home platform.'],
  ['EduSpark', 'eduspark.io', '11-50', 'Online learning for K-12 and universities.'],
  ['GreenGrid Energy', 'greengrid.energy', '201-500', 'Renewable energy management.'],
  ['Retailio', 'retailio.shop', '201-500', 'E-commerce infrastructure for mid-size brands.'],
  ['Cloudform', 'cloudform.cloud', '11-50', 'DevOps tooling and cloud cost optimization.'],
  ['LexBridge', 'lexbridge.legal', '11-50', 'Legal-tech contract automation.'],
  ['FoodLoop', 'foodloop.app', '51-200', 'Restaurant supply and ordering network.'],
  ['TravelMind', 'travelmind.ai', '11-50', 'AI travel planning assistant.'],
  ['SecureBase', 'securebase.io', '51-200', 'Cybersecurity monitoring for SMBs.'],
  ['Craftly', 'craftly.design', '11-50', 'Boutique brand and product design studio.'],
];

// ---------- Job generator ----------
const FIELDS = [
  {
    field: 'Engineering', skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'AWS'],
    titles: ['Frontend Engineer', 'Backend Engineer', 'Full-Stack Developer', 'DevOps Engineer', 'Mobile Engineer (React Native)', 'QA Automation Engineer', 'Site Reliability Engineer', 'Platform Engineer'],
    min: [55, 75], max: [95, 140], cur: 'USD',
  },
  {
    field: 'Design', skills: ['Figma', 'Design systems', 'Prototyping', 'User research'],
    titles: ['Product Designer', 'UX Designer', 'UI Designer', 'Brand Designer', 'Motion Designer', 'Design Lead', 'UX Researcher'],
    min: [50, 70], max: [85, 120], cur: 'USD',
  },
  {
    field: 'Data & AI', skills: ['Python', 'SQL', 'dbt', 'Machine learning', 'Tableau'],
    titles: ['Data Analyst', 'Data Engineer', 'ML Engineer', 'Analytics Engineer', 'BI Developer', 'Data Scientist', 'AI Product Specialist'],
    min: [60, 80], max: [100, 150], cur: 'USD',
  },
  {
    field: 'Product', skills: ['Roadmapping', 'SQL', 'Stakeholder management', 'Agile'],
    titles: ['Product Manager', 'Technical Product Manager', 'Product Owner', 'Growth Product Manager', 'Product Analyst'],
    min: [70, 90], max: [110, 150], cur: 'USD',
  },
  {
    field: 'Marketing', skills: ['SEO', 'Content', 'Paid media', 'HubSpot', 'Analytics'],
    titles: ['Marketing Manager', 'SEO Specialist', 'Content Strategist', 'Performance Marketing Lead', 'Social Media Manager', 'Email Marketing Specialist', 'Growth Marketer'],
    min: [45, 60], max: [75, 110], cur: 'USD',
  },
  {
    field: 'Sales', skills: ['CRM', 'Outbound', 'Negotiation', 'Pipeline management'],
    titles: ['Account Executive', 'SDR', 'Sales Manager', 'Customer Success Manager', 'Partnerships Manager', 'Business Development Rep'],
    min: [40, 55], max: [80, 130], cur: 'USD',
  },
  {
    field: 'Finance', skills: ['Excel', 'Forecasting', 'FP&A', 'Accounting'],
    titles: ['Financial Analyst', 'Accountant', 'FP&A Manager', 'Payroll Specialist', 'Controller'],
    min: [45, 60], max: [80, 115], cur: 'USD',
  },
  {
    field: 'Healthcare', skills: ['Patient care', 'EMR', 'Compliance', 'Triage'],
    titles: ['Registered Nurse', 'Clinical Coordinator', 'Health Data Analyst', 'Medical Office Manager', 'Telehealth Support Specialist'],
    min: [40, 55], max: [70, 100], cur: 'USD',
  },
  {
    field: 'People & Ops', skills: ['Recruiting', 'HRIS', 'Onboarding', 'Employee relations'],
    titles: ['HR Generalist', 'Technical Recruiter', 'Office Manager', 'People Operations Lead', 'Executive Assistant'],
    min: [40, 55], max: [70, 95], cur: 'USD',
  },
  {
    field: 'Customer Support', skills: ['Zendesk', 'Communication', 'Troubleshooting'],
    titles: ['Customer Support Specialist', 'Technical Support Engineer', 'Support Team Lead', 'Community Manager'],
    min: [30, 40], max: [50, 70], cur: 'USD',
  },
];

const CITIES = [
  ['Remote', true], ['Remote', true], ['Remote', true],
  ['New York, US', false], ['San Francisco, US', false], ['London, UK', false],
  ['Berlin, DE', false], ['Paris, FR', false], ['Madrid, ES', false],
  ['Dubai, AE', false], ['Toronto, CA', false], ['Amsterdam, NL', false],
  ['Algiers, DZ', false], ['Oran, DZ', false], ['Austin, US', false],
];

const TYPES = ['Full-time', 'Full-time', 'Full-time', 'Contract', 'Part-time', 'Freelance'];
const LEVELS = ['Entry', 'Mid', 'Mid', 'Senior', 'Senior', 'Lead'];

const RESP = [
  'Own end-to-end delivery of key initiatives, working closely with cross-functional teams.',
  'Ship measurable improvements every sprint and document decisions for the team.',
  'Collaborate with stakeholders to turn ambiguous requirements into shipped work.',
  'Mentor teammates and raise the bar on quality, reliability and craft.',
  'Contribute to planning, estimation and continuous improvement of team processes.',
];

const pick = (arr, i) => arr[i % arr.length];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// ---------- Parse helpers ----------
async function create(cls, fields) {
  const res = await fetch(`${PARSE}/classes/${cls}`, {
    method: 'POST', headers: HEADERS, body: JSON.stringify(fields),
  });
  if (!res.ok) throw new Error(`${cls} create failed ${res.status}: ${await res.text()}`);
  return res.json();
}

async function existingHashes() {
  const res = await fetch(
    `${PARSE}/classes/Job?where=${encodeURIComponent(JSON.stringify({source: 'seed'}))}&limit=1000&keys=dedupeHash`,
    {headers: HEADERS},
  );
  const {results = []} = await res.json();
  return new Set(results.map((r) => r.dedupeHash));
}

// ---------- Seed ----------
console.log('Seeding companies…');
const companyIds = [];
for (const [name, website, size, description] of COMPANIES) {
  const existing = await fetch(
    `${PARSE}/classes/Company?where=${encodeURIComponent(JSON.stringify({name}))}&limit=1`,
    {headers: HEADERS},
  ).then((r) => r.json());
  if (existing.results?.length) {
    companyIds.push(existing.results[0].objectId);
    continue;
  }
  const {objectId} = await create('Company', {name, website, size, description, verified: true, ACL: {'*': {read: true}}});
  companyIds.push(objectId);
  console.log('  +', name);
}

const seen = await existingHashes();
console.log(`\nSeeding jobs… (${seen.size} already seeded)`);
let created = 0;

for (let i = 0; created + seen.size < 110 && i < 160; i++) {
  const f = pick(FIELDS, i);
  const title = pick(f.titles, Math.floor(i / FIELDS.length) + i % f.titles.length);
  const [location, remote] = pick(CITIES, i + Math.floor(i / 3));
  const companyIdx = i % COMPANIES.length;
  const hash = `seed-${i}-${title.replace(/\W+/g, '-').toLowerCase()}`;
  if (seen.has(hash)) continue;

  const lvl = pick(LEVELS, i);
  const lo = rnd(f.min[0], f.min[1]) * 1000;
  const hi = rnd(f.max[0], f.max[1]) * 1000;
  const resp = [pick(RESP, i), pick(RESP, i + 2), pick(RESP, i + 4)];
  const description =
    `${title} at ${COMPANIES[companyIdx][0]} — ${COMPANIES[companyIdx][3]}\n\n` +
    `What you'll do:\n${resp.map((r) => `• ${r}`).join('\n')}\n\n` +
    `What you'll bring:\n• ${lvl === 'Entry' ? '0-2' : lvl === 'Mid' ? '3-5' : '5+'} years of relevant experience\n` +
    `• ${f.skills.slice(0, 3).join(', ')}\n• Strong communication and ownership`;

  await create('Job', {
    company: {__type: 'Pointer', className: 'Company', objectId: companyIds[companyIdx]},
    title,
    description,
    location,
    remote,
    type: pick(TYPES, i + 1),
    salaryMin: lo,
    salaryMax: hi,
    salaryCurrency: f.cur,
    tags: [f.field, ...f.skills.slice(0, 3), lvl],
    status: 'open',
    experienceLevel: lvl.toLowerCase(),
    applyMode: 'internal',
    source: 'seed',
    dedupeHash: hash,
    viewCount: rnd(20, 900),
    applyClicks: rnd(0, 60),
    applicationCount: rnd(0, 25),
    moderationStatus: 'approved',
    featured: i % 17 === 0,
    ACL: {'*': {read: true}},
  });
  created++;
  if (created % 20 === 0) console.log(`  …${created} jobs created`);
}

console.log(`\nDone — ${created} new jobs created, ${companyIds.length} companies available.`);
