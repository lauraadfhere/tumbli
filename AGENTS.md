<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Internationalization (next-intl)

- Locales are declared in `src/i18n/routing.ts` (`en`, `es`; default `en`, always prefixed: `/en/...`, `/es/...`).
- Page copy lives in `messages/<locale>.json` — every locale must have the same keys.
- All pages/layouts live under `src/app/[locale]/`. New pages must call `setRequestLocale(locale)` after `await params`.
- Use `Link`, `useRouter`, `usePathname` from `@/i18n/navigation` (not `next/link`, `next/navigation`) so links keep the locale.
- Server components: `getTranslations` / `setRequestLocale` from `next-intl/server`. Client components: `useTranslations` / `useLocale` from `next-intl` (page must render inside `NextIntlClientProvider`).
- Locale detection, redirects and locale-prefix routing are handled by `src/proxy.ts` (Next 16 renamed `middleware` → `proxy`).
- To add a language: add it to `routing.locales`, create `messages/<locale>.json`, and add a label in `src/components/LanguageSwitcher.tsx`.
- Verify: `npm run build` (typecheck + prerender) then `npm start` and check `/en` and `/es`.
