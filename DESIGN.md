# DESIGN.md — ITOOL

## Committed world: Editorial Red (user-pinned, IESE reference)

Direction pinned by the brief: clone the iese.edu visual language — clean
white institutional surface, single strong red accent, serif editorial voice,
black contrast bands. Light is earned from the scene: an academic/career
product read in daylight, printed-document clarity.

**Signature move:** the red rule — a short red line above names/labels, red
caret ▾ on nav items, red square period after the wordmark-in-bands
("iTool."). Plus the serif headline voice: big, unhurried, print-like.

## Tokens

| Role | Value |
|---|---|
| Ground | `#FFFFFF` |
| Tinted surface | `#F5F5F4` (zinc-100) panels, `zinc-200` hairline borders |
| Text | `zinc-900` headings / `zinc-600` body / `zinc-400` muted |
| Accent (IESE red) | `#027564` — buttons, carets, rules, links-on-dark, ® |
| Dark band | `#0A0A0A` sections for contrast (jobs, footer) |
| Danger | `red-600` |

## Type

- **Instrument Serif** — display voice: hero headline, section headlines,
  quotes. Normal + italic. Large sizes, tight-but-print tracking.
- **Geist Sans** — UI, nav (uppercase, `tracking-[0.14em]`, text-xs/xs-13px,
  semibold), body, buttons.
- **Geist Mono** — data only (prices, dates).
- **Wordmark** "iTool®" — Instrument Serif italic, black on light / white on
  dark, ® in red.

## Rules

- No kicker/eyebrow pills. Section labels use the red rule above text instead.
- No gradient text, no glass, no ghost cards. Borders are hairline zinc-200;
  shadows only on the floating CV document (soft, offset, blurred).
- Card radii 10–14px. Buttons: red solid pill/rounded for primary, black
  outline ghost for secondary on light; inverse on dark bands.
- Icons: single-stroke inline SVG, 1.5–1.8px. Chevron `›` echoes IESE arrows.
- One authored motion: hero document `rise-in` ease-out; hovers 150ms.
- Themed browser surfaces: `::selection` red bg/white text, thin light
  scrollbar, `color-scheme: light`, red/30 focus rings.
- Serif for voice, sans for work. Never serif on inputs or dense UI.

## Surface briefs

- **Landing (Persuade):** white header (uppercase nav, red carets) → split
  hero (CV document left in zinc-100 panel, serif headline right, red accents)
  → tinted features → black jobs band (serif "Stories."-style) → pricing on
  zinc-50 → red CTA band → black footer.
- **Auth (Operate):** white cards on zinc-50 page, serif title, red submit,
  real error states.
- **App/editor (Operate):** standard web shell, zinc-50 ground, white panels,
  red for primary actions and active states, white document in preview.
