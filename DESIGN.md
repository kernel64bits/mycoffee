# Design pass: implementation plan

Status: agreed, 2026-12-27. Logo A ("dial and bean") chosen; steps 1 to 4 done.

Goal: give the app its own identity and make the list and coffee pages easier to read. No new features, no data model changes, no new runtime dependency.

Out of scope: animations, gradients, tab bar.

Each step ends with `docker compose run --rm tools npm run verify` and `sh scripts/e2e.sh` passing, a look at 375 px, and one commit.

## 1. Logo, app icon, manifest

- `src/components/Logo.tsx`: the chosen mark as inline SVG, colored with CSS variables.
- `src/app/icon.svg` and `src/app/apple-icon.tsx` (180 px PNG generated with `next/og`). Full-bleed square: iOS rounds the corners itself. The icon files and the manifest hold literal colors, like `themeColor`; the exception is in `AGENTS.md`.
- `src/app/manifest.ts`: name, standalone display, icons (192 and 512 px).
- Logo in `TopBar` (home) and on `/login`.
- Done when: icon, manifest and apple icon load signed out, and the app added to the iPhone home screen shows the logo.

## 2. Coffee list

- Thumbnails 56 → 72 px (stored thumbnails are 240 px, enough at 3x).
- No photo: the brand's initial on `--primary-soft`.
- Best setting: large number, "clicks" small below. Keep the text "106 clicks" readable as one phrase (tests, screen readers).
- "Sign out" moves from the top bar to the bottom of the list.
- Empty state with the logo.

## 3. Coffee page

- "Best setting" as a filled `--primary` card with a very large number.
- "Try next" on its own line with a finer or coarser arrow. `hint` and `nextStep` in `features/shots/hint.ts` return `{ text, direction }` instead of a string; direction is null when there is none. Update `tests/unit/shot-hint.test.ts`.
- Taste chips in the history: one color per taste, always with the word.

## 4. Fonts and dark mode

- Display font for headings and click numbers with `next/font` (self-hosted); body text stays on the system font.
- Dark palette under `prefers-color-scheme: dark` in `globals.css`, `color-scheme: light dark`.
- `themeColor` in `layout.tsx`: one entry per scheme, each matching `--surface`.
- Check contrast (4.5:1 for text) in both schemes, including chips, the best card and inconclusive rows.

## Decided at step 4

- Display font: **Fraunces** (soft serif with optical sizing), for headings, click numbers, the time field, the app name and the brand initials. Compared with Bricolage Grotesque (tighter, more modern sans) and Nunito (rounded sans). To change it, swap the font in `src/app/layout.tsx`.
- Dark mode follows the system setting; there is no switch. The logo and app icon keep the same colors, and the best card stays a deep brown with light text.
- The manifest has one set of colors (no per-scheme variant), so it keeps the light ones; `themeColor` covers both schemes.

## Open

- To check on the real iPhone: dark mode in the home screen app (status bar, launch screen).
