# PRODUCT.md — ITOOL

## What it is
**Tumbli** (repo/spec legacy names: ITOOL / CVForge) is a **CV-builder-first** web
platform. The CV engine is the core product: fast, ATS-friendly resume building with
live preview, templates (including a 1000+ Word .docx library), PDF export,
multi-language and AI help. Layered on top is a **job board** where employers post
jobs and candidates apply with their CV in one click.

## Why it exists
CV builders acquire candidates cheaply; jobs monetize employers. A CV built on the
platform can be attached to a job application in one click — the two sides
reinforce each other.

## Users
- **Candidates** — build CVs, export PDFs, browse/apply to jobs. Freemium.
- **Employers** — company profile, post jobs (paid), review applicants in a pipeline.
- **Admins** — moderate jobs, manage plans, templates, users.

## Core flows
1. Signup (candidate vs employer) → dashboard.
2. Candidate: create CV → edit sections → live preview → export PDF (watermarked on free).
3. Candidate: browse jobs → one-click apply with a frozen PDF snapshot of a CV.
4. Employer: company profile → pay → publish job → review applicants in a pipeline.

## Business model
Freemium candidates (Pro monthly/yearly, one-time Download Pass) + paid employer
job posts (single, pack of 5, featured upgrade).

## Stack (committed)
- Frontend: **Next.js 16 + TypeScript + Tailwind 4** (this repo, `src/app/[locale]` with next-intl, locales en/es).
- Backend: **Parse Server hosted on Back4App** — JS SDK client-side now; Cloud Code later.
- DB: MongoDB via Back4App. Media: Cloudinary (signed uploads, later). PDF: Puppeteer job (later). Payments: provider TBD by business country.

## Key credentials status
Back4App App ID + JS key live in `.env.local` (`NEXT_PUBLIC_*`). Master key stored
server-side only (`PARSE_MASTER_KEY`), never in client bundles.

## Platform
Web (Next.js). Modes: landing/pricing = Persuade; app/editor/dashboard = Operate.
Visual direction: **krabben-style depth** (paper panels, soft elevation, ink rules)
on a yellow/ink Tumbli brand surface. Logo: `public/brand/tumbli-logo.png`.
