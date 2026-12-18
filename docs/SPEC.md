# CV Maker & Jobs Platform: Project Specification

> Working name: **CVForge** (shipped brand: **ITOOL**).
> Goal: a **CV-builder-first** platform (the engine is the core product) that also lets **employers post jobs** and lets candidates **apply with their CV in one click**.

---

## 1. Vision

| Pillar | Description |
|---|---|
| **CV Engine (priority #1)** | Fast, ATS-friendly, live-preview CV/resume builder with multiple templates, PDF export, multi-language and AI help. |
| **Job Board (priority #2)** | Employers post jobs, candidates browse and apply using a CV built on the platform. |
| **Monetisation** | Freemium for candidates (Pro plan or per-download pass) plus paid job posts for employers. |

---

## 2. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| **Backend** | **Parse Server** (hosted on **Back4App**) | Auth, database API, Cloud Code, Live Query, roles/ACL/CLP |
| **Database** | **MongoDB** (Back4App-managed) | Parse's best-supported store |
| **Media storage** | **Cloudinary** | Profile photos, company logos, template thumbnails, CV PDFs |
| **Frontend** | **Next.js (React) + TypeScript** | SSR for SEO on job pages and landing pages; Parse JS SDK |
| **Styling** | Tailwind CSS | Template rendering is plain HTML/CSS, so the preview and the PDF match |
| **PDF export** | Puppeteer (headless Chromium) in a Cloud Code job or small worker | Renders the same HTML as the preview |
| **Payments** | See section 8 | Hosted checkout plus webhooks |
| **Email** | Resend / Brevo / SES | Verification, password reset, application alerts |
| **Search (later)** | MongoDB Atlas Search or Meilisearch | Job search and filters |
| **Hosting** | Parse on Back4App; frontend on Vercel | Parse Dashboard is protected and admin-only |

---

## 3. Architecture

```
Browser (Next.js)
   |  Parse JS SDK (REST / Live Query)
   v
Parse Server (Back4App) -- Cloud Code (business rules, payments, signed uploads, PDF jobs)
   |                |
   v                |-- Cloudinary (signed uploads, image delivery, PDFs)
MongoDB             |-- Payment provider (checkout + webhooks)
                    `-- Email provider
```

**Rules of the architecture**

1. The client never decides entitlements (plan limits, paid features). Cloud Code does.
2. Every class has strict **CLP + ACL**. Nothing is public unless it must be (published jobs, public CV links).
3. Files are uploaded **directly from the browser to Cloudinary** with a **signature issued by Cloud Code**.
4. Parse stores only the **`publicId`, `url`, `resourceType`, `bytes`** of each file.

---

## 4. Roles

| Role | Can do |
|---|---|
| `candidate` | Manage own CVs, apply to jobs, save jobs |
| `employer` | Manage own company, post and edit own jobs, view applications to own jobs |
| `admin` | Moderate jobs, manage plans, users, templates |

Assign roles in Cloud Code `afterSave` of `_User` (based on `accountType` chosen at signup; **admin is never self-assignable**).

---

## 5. Data Model (Parse classes)

| Class | Key fields | Access |
|---|---|---|
| `_User` | `email`, `accountType` (candidate/employer), `fullName`, `avatar`, `locale`, `plan`, `planStatus` | Owner only |
| `Profile` | `user`, `headline`, `phone`, `city`, `country`, `links[]`, `avatarPublicId`, `avatarUrl` | Owner R/W |
| `CV` | `owner`, `title`, `templateId`, `data` (JSON), `language`, `isPublic`, `slug`, `lastExportedAt`, `version` | Owner R/W; public read only if `isPublic` |
| `CVVersion` | `cv`, `data`, `createdAt` | Owner |
| `Template` | `key`, `name`, `category`, `isPremium`, `thumbUrl`, `config`, `active` | Public read, admin write |
| `Company` | `owner`, `name`, `logoPublicId`, `logoUrl`, `website`, `size`, `description`, `verified` | Owner R/W, public read of verified |
| `Job` | `company`, `postedBy`, `title`, `description`, `location`, `remote`, `type`, `salaryMin/Max/Currency`, `tags[]`, `status`, `expiresAt`, `featured`, `slug` | Public read when `published`; owner write |
| `Application` | `job`, `candidate`, `cv`, `cvPdfUrl`, `coverLetter`, `status`, `employerNote` | Candidate and the job's employer only |
| `SavedJob` | `user`, `job` | Owner |
| `Plan` | `key`, `name`, `priceCents`, `currency`, `interval`, `limits`, `providerPriceId` | Public read, admin write |
| `Subscription` | `user`, `plan`, `provider`, `providerCustomerId`, `providerSubId`, `status`, `currentPeriodEnd` | **Cloud Code only (master key)** |
| `Payment` | `user`, `kind`, `amountCents`, `currency`, `provider`, `providerRef`, `status`, `refId` | **Cloud Code only** |
| `Entitlement` | `user`, `type`, `remaining`, `expiresAt` | **Cloud Code only** |
| `MediaAsset` | `owner`, `publicId`, `url`, `resourceType`, `bytes`, `purpose` | Owner read |
| `AuditLog` | `actor`, `action`, `target`, `meta` | Admin only |

---

## 6. The CV Engine (the core product)

### 6.1 Single source of truth: structured JSON

```json
{
  "basics": { "fullName": "", "headline": "", "email": "", "phone": "", "location": "", "photo": { "publicId": "", "url": "" }, "links": [] },
  "summary": "",
  "experience": [{ "company": "", "role": "", "start": "2022-01", "end": null, "current": true, "bullets": [""] }],
  "education":  [{ "school": "", "degree": "", "start": "", "end": "", "details": "" }],
  "skills":     [{ "group": "Technical", "items": ["", ""] }],
  "languages":  [{ "name": "", "level": "" }],
  "projects":   [],
  "certifications": [],
  "customSections": [],
  "layout": { "template": "classic", "accent": "#1f4fd8", "font": "Inter", "fontSize": 10.5, "spacing": 1.0, "sectionOrder": [] }
}
```

### 6.2 Engine modules

| Module | What it does |
|---|---|
| **Editor** | Section-by-section form, drag-and-drop reorder, autosave (debounced) to `CV.data`, undo/redo from `CVVersion` |
| **Live preview** | A4/Letter page rendering of the same HTML/CSS used for export |
| **Template system** | Each template = React component + `config` (colors, fonts, spacing) |
| **PDF export** | Cloud Code job renders the CV HTML with Puppeteer, uploads the PDF to Cloudinary, returns a signed URL. Free users get a watermark |
| **ATS check** | Rule-based score: single-column option, standard section names, keyword match |
| **Import** | Upload existing PDF/DOCX, extract text, map to JSON schema (AI-assisted) |
| **AI assistant** | Rewrite bullets, generate summary, tailor CV to a job post, cover letters |
| **Multi-language / RTL** | Per-CV `language`; RTL layouts for Arabic/Hebrew |
| **Public link** | Optional shareable page `/c/:slug` |
| **Multiple CVs** | Duplicate and tailor a CV per job application |

---

## 7. Cloudinary (later phase)

Signed uploads via Cloud Code (`getUploadSignature`, `registerAsset`), folders `cvforge/avatars`, `cvforge/logos`, `cvforge/cv-pdfs`, `cvforge/templates`, strict transformations, orphan cleanup job.

---

## 8. Payments (later phase)

- Candidates: Free (watermarked export), Download Pass (one-time), Pro Monthly/Yearly.
- Employers: single job post, 5-pack, featured upgrade, subscription later.
- Hosted checkout + **webhooks as source of truth**, idempotent on `providerRef`, server-side prices, entitlements enforced in Cloud Code only.

---

## 9. Platform Pages

Public: `/` landing, `/templates`, `/pricing`, `/jobs`, `/jobs/[slug]`, `/companies/[slug]`, `/c/[slug]`, legal pages, auth pages.

Candidate: `/app` dashboard, `/app/cv/new`, `/app/cv/[id]/edit`, `/app/cv/[id]/export`, cover letters, applications, saved jobs, profile, billing, settings.

Employer: `/employer` dashboard, company, jobs new/edit/applicants pipeline, billing.

Admin: metrics, moderation, users, templates, plans, payments, reports.

---

## 10. Job Board Rules

- Verified email + company profile required to post.
- `draft -> pending (paid) -> published -> closed/expired`. First-time employers get manual review.
- Applying creates an `Application` with a **frozen PDF snapshot** of the CV.
- Anti-spam: rate limits, report button, keyword filter.

---

## 11. Security & Compliance Checklist

Master key server-side only; `allowClientClassCreation: false` eventually; strict CLP+ACL; input validation in `beforeSave`; rate limiting; signed uploads; webhook verification; GDPR export/delete; legal pages; daily backups; Sentry.

---

## 12. Roadmap

| Phase | Scope |
|---|---|
| 0 Setup | Parse + Back4App + auth + roles |
| 1 CV Engine MVP | Editor, 3 templates, live preview, autosave, PDF export w/ watermark |
| 2 Payments | Plans, checkout, webhooks, entitlements |
| 3 Job Board | Companies, posting, search, apply, pipeline |
| 4 Growth | ATS checker, AI assistant, import, templates, SEO |
| 5 Scale | Candidate search, team seats, analytics, mobile |

*Spec version 1.0 (adapted to Back4App hosted backend), 2026-12-09.*
