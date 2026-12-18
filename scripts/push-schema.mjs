// Pushes the platform data model to Back4App Parse Server via the REST schema API.
// Requires MASTER_KEY (server-only). Run: node scripts/push-schema.mjs
import {readFileSync} from 'node:fs';

const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
);

const SERVER = env.NEXT_PUBLIC_PARSE_SERVER_URL ?? 'https://parseapi.back4app.com';
const HEADERS = {
  'X-Parse-Application-Id': env.NEXT_PUBLIC_PARSE_APP_ID,
  'X-Parse-Master-Key': env.PARSE_MASTER_KEY,
  'Content-Type': 'application/json',
};

const S = 'String';
const N = 'Number';
const B = 'Boolean';
const D = 'Date';
const A = 'Array';
const O = 'Object';
const G = 'GeoPoint';
const P = (targetClass) => ({type: 'Pointer', targetClass});

const CLASSES = {
  Profile: {
    user: P('_User'), headline: S, phone: S, city: S, country: S,
    links: A, avatarPublicId: S, avatarUrl: S,
  },
  CV: {
    owner: P('_User'), title: S, templateId: S, data: O, language: S,
    isPublic: B, slug: S, lastExportedAt: D, version: N,
  },
  CVVersion: {cv: P('CV'), owner: P('_User'), version: N, data: O},
  CLVersion: {coverLetter: P('CoverLetter'), owner: P('_User'), version: N, data: O},
  CoverLetter: {
    owner: P('_User'), title: S, data: O, cv: P('CV'), job: P('Job'),
    version: N,
  },
  Template: {
    key: S, name: S, category: S, isPremium: B, thumbUrl: S, config: O, active: B,
    usageCount: N,
  },
  Company: {
    owner: P('_User'), name: S, logoPublicId: S, logoUrl: S, website: S,
    size: S, description: S, verified: B, verifyStatus: S, verifyNote: S,
  },
  Job: {
    company: P('Company'), postedBy: P('_User'), title: S, description: S,
    location: S, remote: B, type: S, salaryMin: N, salaryMax: N,
    salaryCurrency: S, tags: A, status: S, expiresAt: D, featured: B, slug: S,
    geo: G, experienceLevel: S, languages: A, benefits: A,
    screeningQuestions: A, applyMode: S, externalUrl: S, source: S,
    sourceUrl: S, dedupeHash: S, viewCount: N, applyClicks: N,
    applicationCount: N, featuredUntil: D, reportCount: N, moderationStatus: S,
  },
  Application: {
    job: P('Job'), candidate: P('_User'), cv: P('CV'), cvPdfUrl: S,
    coverLetter: S, status: S, employerNote: S, answers: A, matchScore: N,
    source: S, stage: S, tags: A, rejectedReason: S, withdrawnAt: D,
  },
  SavedJob: {user: P('_User'), job: P('Job')},
  Plan: {
    key: S, name: S, priceCents: N, currency: S, interval: S,
    limits: O, providerPriceId: S,
  },
  Subscription: {
    user: P('_User'), plan: P('Plan'), provider: S, providerCustomerId: S,
    providerSubId: S, status: S, currentPeriodEnd: D,
  },
  Payment: {
    user: P('_User'), kind: S, amountCents: N, currency: S, provider: S,
    providerRef: S, status: S, refId: S,
  },
  Entitlement: {user: P('_User'), type: S, remaining: N, expiresAt: D},
  MediaAsset: {
    owner: P('_User'), publicId: S, url: S, resourceType: S, bytes: N, purpose: S,
  },
  AuditLog: {actor: P('_User'), action: S, target: S, meta: O},
  JobView: {job: P('Job'), user: P('_User'), at: D},
  TalentPost: {
    owner: P('_User'), role: S, field: S, pitch: S, skills: A,
    salaryMin: N, salaryMax: N, salaryCurrency: S, location: S, remote: B,
    availability: S, experienceYears: N, cv: P('CV'), status: S, viewCount: N,
  },
  TalentOffer: {
    post: P('TalentPost'), toUser: P('_User'), fromUser: P('_User'),
    company: P('Company'), job: P('Job'), message: S, salaryOffer: S, status: S,
  },
  SearchSave: {
    user: P('_User'), query: O, filters: O, frequency: S, lastSentAt: D,
  },
  Message: {
    application: P('Application'), from: P('_User'), to: P('_User'),
    body: S, readAt: D, attachments: A,
  },
  Notification: {user: P('_User'), type: S, payload: O, readAt: D},
  CompanyReview: {
    company: P('Company'), author: P('_User'), rating: N, title: S,
    pros: S, cons: S, status: S, employmentStatus: S,
  },
  JobComment: {
    job: P('Job'), author: P('_User'), authorName: S, body: S,
  },
  SalaryDatapoint: {
    title: S, city: S, country: S, amount: N, currency: S, period: S, source: S,
  },
  Report: {reporter: P('_User'), targetType: S, targetId: S, reason: S, status: S},
  FeedSource: {name: S, url: S, format: S, mapping: O, active: B, lastRunAt: D},
};

// Baseline: client may read; writes guarded by object ACLs; addField blocked (schema is ours).
const OPEN_CLP = {
  find: {'*': true}, get: {'*': true}, count: {'*': true},
  create: {requiresAuthentication: true},
  update: {'*': true}, delete: {'*': true}, addField: {},
};

// Public catalog data: read by anyone, written only by Cloud Code / dashboard (master key).
const CATALOG_CLP = {
  find: {'*': true}, get: {'*': true}, count: {'*': true},
  create: {}, update: {}, delete: {}, addField: {},
};

// Billing/security records: master key only, nothing from clients.
const MASTER_ONLY_CLP = {
  find: {}, get: {}, count: {}, create: {}, update: {}, delete: {}, addField: {},
};

// Members-only job system: only the `paid` role may read; posters write via ACL.
const PAID_CLP = {
  find: {'role:paid': true}, get: {'role:paid': true}, count: {'role:paid': true},
  create: {requiresAuthentication: true},
  update: {'*': true}, delete: {'*': true}, addField: {},
};

// Owner-scoped records: authenticated reads, writes guarded by object ACLs.
const AUTH_CLP = {
  find: {requiresAuthentication: true}, get: {requiresAuthentication: true},
  count: {requiresAuthentication: true},
  create: {requiresAuthentication: true},
  update: {'*': true}, delete: {'*': true}, addField: {},
};

const CLP = {
  Template: CATALOG_CLP,
  Plan: CATALOG_CLP,
  Subscription: MASTER_ONLY_CLP,
  Payment: MASTER_ONLY_CLP,
  Entitlement: AUTH_CLP,
  AuditLog: MASTER_ONLY_CLP,
  Job: CATALOG_CLP,
  Company: CATALOG_CLP,
  Application: AUTH_CLP,
  CompanyReview: AUTH_CLP,
  JobComment: CATALOG_CLP,
  Profile: AUTH_CLP,
  CV: AUTH_CLP,
  CVVersion: AUTH_CLP,
  CLVersion: AUTH_CLP,
  CoverLetter: AUTH_CLP,
  SavedJob: AUTH_CLP,
  SearchSave: AUTH_CLP,
  Message: AUTH_CLP,
  Notification: AUTH_CLP,
  MediaAsset: AUTH_CLP,
  JobView: MASTER_ONLY_CLP,
  TalentPost: CATALOG_CLP,
  TalentOffer: AUTH_CLP,
  SalaryDatapoint: MASTER_ONLY_CLP,
  Report: MASTER_ONLY_CLP,
  FeedSource: MASTER_ONLY_CLP,
};

const INDEXES = {
  Job: {
    job_active: {status: 1, expiresAt: 1, createdAt: -1},
    job_company: {company: 1},
  },
  Application: {
    app_job_stage: {job: 1, stage: 1},
    app_candidate: {candidate: 1, createdAt: -1},
    app_job_candidate: {job: 1, candidate: 1},
  },
  Message: {msg_thread: {application: 1, createdAt: 1}},
  Notification: {notif_user: {user: 1, readAt: 1, createdAt: -1}},
  JobView: {view_user: {user: 1, at: -1}},
};

function fieldsPayload(fields) {
  return Object.fromEntries(
    Object.entries(fields).map(([name, def]) => [
      name,
      typeof def === 'string' ? {type: def} : def,
    ]),
  );
}

async function call(method, path, body) {
  const res = await fetch(`${SERVER}${path}`, {method, headers: HEADERS, body: JSON.stringify(body)});
  const json = await res.json().catch(() => ({}));
  return {ok: res.ok, status: res.status, json};
}

for (const [className, fields] of Object.entries(CLASSES)) {
  const body = {className, fields: fieldsPayload(fields), classLevelPermissions: CLP[className] ?? OPEN_CLP};
  if (INDEXES[className]) body.indexes = INDEXES[className];
  let r = await call('POST', `/schemas/${className}`, body);
  if (!r.ok && /already exists|exist/i.test(JSON.stringify(r.json))) {
    r = await call('PUT', `/schemas/${className}`, body);
  }
  // Re-running cannot redefine identical indexes — retry without them.
  if (!r.ok && /Index .* exists/i.test(JSON.stringify(r.json))) {
    delete body.indexes;
    r = await call('PUT', `/schemas/${className}`, body);
  }
  console.log(`${r.ok ? 'ok ' : 'ERR'} ${className}${r.ok ? '' : ' ' + JSON.stringify(r.json)}`);
}
