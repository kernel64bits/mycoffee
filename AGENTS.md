# Agent notes

Coffee: a single-user espresso dial-in tracker. English UI and code. Specs and implementation plan: `SPEC.md`; design decisions: `DESIGN.md`.

- Target device: an iPhone running the latest iOS (Safari). Design for touch and about 375px wide first, and check browser support for new CSS/JS features against current Safari, not just Chrome. E2E runs in WebKit at that size.
- Stack: Next.js (App Router), plain `pg` (no ORM), PostgreSQL, zod, Better Auth (email + password, sign-up disabled).
- Work in Docker: `docker compose run --rm tools npm run verify` must pass before a change is done. E2E: `sh scripts/e2e.sh` (own app + `coffee_e2e` database, dropped afterwards; never touches the dev `coffee` database). Do not run `docker compose run --rm e2e` directly: it leaves `coffee_e2e` and `web-e2e` behind.
- Local ports: app 3001, postgres 5433.
- The app is in production (Vercel + Neon, see `docs/deployment.md`). Treat a push to `main` as a deploy: the build runs the migrations on the production database.
- Colors are CSS variables in `src/app/globals.css` only. The exceptions are files that cannot read CSS variables: `themeColor` in `src/app/layout.tsx` (one entry per color scheme, each matching `--surface`), `src/app/manifest.ts` (the light `--background`, `--surface`), and `src/app/icon.svg` with `src/components/logo-mark.ts` (the `--logo-*` colors; also used by `apple-icon.tsx` and `/icons/[size]`).
- Pages behind sign-in live in `src/app/(app)/` and render their own `TopBar`. The `(app)` layout guards pages only: every server action and route handler must call `requireSession` itself. One deliberate exception: the photo route handler (`src/app/api/coffees/[id]/photo/route.ts`) uses `getSession` and returns 401, because `requireSession` would redirect an image request to the sign-in page. The app icons (`src/app/icons/[size]/route.tsx`) are public on purpose.
- Migrations live in `db/migrations` (applied by `npm run db:migrate`); never edit an applied migration.
- Accounts are created only with `npm run user:create -- <login> <password>` (a login without "@" is stored as `<login>@coffee.local`).
- Never commit secrets, `.env*` files or real personal data. Use placeholders such as you@example.com.
