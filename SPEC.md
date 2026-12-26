# Coffee dial-in tracker: specs and implementation plan

Status: agreed, 2026-12-26.

## 1. Goal

For each coffee I buy, remember the espresso shots I tried (grinder clicks, extraction time, taste) and which one was best, so I can set the grinder without starting over.

Single user, iPhone first, about 15 coffees and at most 10 shots each.

## 2. Features (v1)

### Coffees

- Fields: brand, name (both required), country, notes, photo of the bag (optional).
- List (home page): thumbnail, brand, name, country and the **best setting** of the double in large text ("108 clicks"), the single's in small text if there is one, or "not dialed in". A search box is not needed at this size.
- Sorted by most recently used.
- Create, edit, delete. Deleting a coffee deletes its photo and shots, after a confirmation.

### Shots

| Field | Required | Notes |
|---|---|---|
| Basket | yes | `double` (default) or `single` |
| Grinder clicks | yes | Integer, +/- stepper. Prefilled from "try next", else the previous shot, else 108. 100 clicks = one rotation, lower = finer, espresso is usually 100 to 115 (no hard limit) |
| Extraction time (s) | yes, unless inconclusive | Typed, or filled by the built-in timer. Accepts `,` and `.` |
| Taste | no | `sour`, `balanced`, `bitter` |
| Inconclusive | no | Channeling or other failed shot |
| Comment | no | Free text, e.g. "channeling" |
| Dose in (g) | no | Prefilled: 19 for a double, 9 for a single, else the previous shot of that basket |
| Yield out (g) | no | Weighed espresso |
| Try next (clicks) | no | What I want to test next time |
| Date | automatic | |

- History on the coffee page, newest first. Inconclusive shots are greyed out.
- Shots can be edited and deleted.

### Best setting

- I pick it: one shot per coffee **and per basket** can be marked **best** with one tap. Marking another moves the mark.
- An inconclusive shot cannot be best.
- The coffee page shows, per basket used: the best setting, and what to test next (the latest shot's "try next" if set, else the hint). The hint is hidden when the latest shot is the best one.

### Hint for the next shot

A pure function of the conclusive shots of one coffee and one basket. Target window: 20 to 30 s, stored as constants.

**Bracket first:** if some shot was too slow (over 30 s) at fewer clicks than some shot that was too fast (under 20 s), and no shot has been in range, suggest the rounded midpoint of the closest such pair ("Try 108"). Otherwise use the last conclusive shot:

| Last shot | Hint |
|---|---|
| Under 20 s | Grind finer (fewer clicks) |
| Over 30 s | Grind coarser (more clicks) |
| In range, sour | Try slightly finer |
| In range, bitter | Try slightly coarser |
| In range, balanced or no taste | Good: mark it as best if you like it |

If the two clicks of the bracket are adjacent, there is nothing between them to try: the hint says so and points to dose and puck prep.

Time wins over taste when the time is out of range. Except for the bracket, the hint gives a direction, not a number of clicks.

### Timer

Start / Stop button on the new shot form; Stop fills the time field, which stays editable. Elapsed time is computed from the start timestamp, so it stays right if the screen locks.

### Not in v1

Multiple grinders or machines, finished-bag archive, roast date, ratings, charts, statistics, sharing, offline mode, several photos per coffee, automatic recognition of the bag.

A time comparison between shots only means something if the dose is about the same. Keep it constant, or record it in the optional field.

## 3. Screens

| Route | Content |
|---|---|
| `/login` | Sign in (copied) |
| `/` | Coffee list, "Add coffee" |
| `/coffees/new` | Coffee form |
| `/coffees/[id]` | Photo, details, **best setting or hint** at the top, "New shot", history |
| `/coffees/[id]/edit` | Coffee form, delete |
| `/coffees/[id]/shots/new` | Shot form with timer |
| `/coffees/[id]/shots/[shotId]` | Edit or delete a shot |
| `/api/coffees/[id]/photo` | Photo bytes (`?size=thumb`), session required |
| `/api/auth/*` | Better Auth (copied) |

No drawer or sidebar: a top bar with a back link is enough.

## 4. Architecture

Same shape as reps-tracker: one Next.js App Router application (TypeScript), server components for reads, server actions for writes, plain `pg` with hand-written SQL, zod validation, Better Auth (one account, sign-up disabled), PostgreSQL in Docker locally and Neon in production, hosted on Vercel.

```mermaid
flowchart LR
  Phone[iPhone / Safari PWA] --> App[Next.js on Vercel]
  App --> DB[(Neon Postgres: auth, coffees, shots, photos)]
```

```
src/app/              routes
src/features/coffees/ queries, actions, validation, form, photo resize
src/features/shots/   queries, actions, validation, form, timer, hint
src/features/auth/    copied
src/server/           auth, db, env (copied)
src/components/       ui kit (copied, trimmed)
db/migrations/        numbered SQL
scripts/  tests/  dev/
```

### Photos: stored in Postgres

The one thing reps-tracker does not have.

- The browser resizes the picture before upload (canvas): a main image of about 1200 px and a thumbnail of about 240 px, both JPEG. Together they must stay under 1 MB, the default body limit of Next.js server actions.
- Stored as `bytea` in their own table, so list queries never load them. Even 100 coffees would take only about 30 MB.
- Served by a route handler that checks the session, with `Cache-Control: private` and a `?v=<updated_at>` parameter to refresh after a change.
- The server checks the size and the JPEG signature of what it receives.
- To check on the real iPhone: photo from camera and from library (HEIC), portrait orientation.

Alternative: Vercel Blob (private). It is the usual choice for files, but it adds a service, a token, a local substitute and orphan cleanup, for no gain at this volume.

## 5. Data model

The Better Auth tables are copied from `001_baseline.sql`. No `user_id` on app tables (single user, as in reps-tracker ADR 001).

```sql
CREATE TABLE coffee (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand      text NOT NULL,
  name       text NOT NULL,
  country    text NOT NULL DEFAULT '',
  notes      text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE coffee_photo (
  coffee_id  uuid PRIMARY KEY REFERENCES coffee(id) ON DELETE CASCADE,
  image      bytea NOT NULL,
  thumbnail  bytea NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE shot (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coffee_id    uuid NOT NULL REFERENCES coffee(id) ON DELETE CASCADE,
  basket       text NOT NULL DEFAULT 'double' CHECK (basket IN ('single', 'double')),
  clicks       integer NOT NULL CHECK (clicks >= 0),
  next_clicks  integer CHECK (next_clicks >= 0),
  duration_s   numeric(4,1) CHECK (duration_s > 0),
  taste        text CHECK (taste IN ('sour', 'balanced', 'bitter')),
  inconclusive boolean NOT NULL DEFAULT false,
  is_best      boolean NOT NULL DEFAULT false,
  comment      text NOT NULL DEFAULT '',
  dose_g       numeric(4,1) CHECK (dose_g > 0),
  yield_g      numeric(5,1) CHECK (yield_g > 0),
  created_at   timestamptz NOT NULL DEFAULT now(),
  CHECK (inconclusive OR duration_s IS NOT NULL),
  CHECK (NOT (is_best AND inconclusive))
);
CREATE INDEX shot_coffee_idx ON shot (coffee_id, created_at DESC);
CREATE UNIQUE INDEX shot_one_best_idx ON shot (coffee_id, basket) WHERE is_best;
```

Marking a best shot clears the old mark and sets the new one in one transaction. Marking a shot inconclusive also clears its mark.

## 6. Reuse from reps-tracker

Copy files into this new repository (no shared package: two small personal apps do not justify it).

| Action | Files |
|---|---|
| Copy, rename only | `src/server/{db,auth,config}`, `src/features/auth`, `src/app/api/auth`, `src/app/login`, `db/migrations/001_baseline.sql`, `scripts/{migrate,create-user,reset,e2e-reset,test-database}.ts`, `scripts/{admin,e2e}.sh`, `Dockerfile`, `compose.yaml`, `dev/`, `vercel.json`, `next.config.ts`, tsconfig, eslint, vitest, playwright configs, `.gitignore`, `.dockerignore`, `.nvmrc`, `.env.example`, `package.json` |
| Copy and trim | `components/ui.tsx` and `ui.css`, `globals.css` (new accent color), `manifest.ts`, `scripts/make-icons.ts`, `AGENTS.md`, `docs/deployment.md`, the generic tests (auth, config, identifier, headers, reset, login e2e) |
| Reuse as a pattern | `SwipeRow` (swipe to delete a shot), `Stopwatch` (ticking), config delete button, exercise form and validation |
| Leave behind | sessions, templates, exercises, history, stats, `AppShell` / `NavLinks`, design-system pages, migrations 002 to 006, `recharts`, `@dnd-kit/*` |

### Do not copy, and rename before first run

These would let the new app touch reps-tracker data:

- **Never copy** `.vercel/` (deploys would go to the reps-tracker project), `.git/`, `.env*` other than `.env.example`, `node_modules/`, `.next/`.
- `compose.yaml`: change `name: reps-tracker` (otherwise the **same Docker volumes and database** are used) and the host ports (for example 3001 and 5433), with matching auth URLs.
- `scripts/admin.sh`: rename the keychain items `reps-prod-db-url` and `reps-prod-auth-secret` to `coffee-prod-*`. Otherwise `admin.sh prod reset` here would **wipe the reps-tracker production database**.
- Database name and user `reps` to `coffee`, including `reps_test` and `reps_e2e`.
- Better Auth: set `advanced.cookiePrefix: "coffee"`, as both apps share cookies on `localhost`.
- Production: new GitHub repository, new Vercel project, new Neon database, new auth secret.

Also: reps-tracker accepts passwords of 1 character. For an app on the public internet, use a long one.

## 7. Implementation plan

Each step ends with `docker compose run --rm tools npm run verify` passing and one commit.

| # | Step | Done when |
|---|---|---|
| 1 | **Skeleton**: copy, strip, rename (section 6), `git init` | Sign-in works locally on the new ports and database; no "reps" left outside docs |
| 2 | **Coffees**: migration, list, create, edit, delete | A coffee survives a restart; required fields are checked |
| 3 | **Photos**: resize, upload, serve, replace, remove | Works from the iPhone camera and library; photo URL fails when signed out |
| 4 | **Shots**: add, history, edit, delete, mark best | Best setting appears on the list; only one best per coffee and basket |
| 5 | **Dial-in help**: hint and timer | Unit tests cover the bracket, every row of the hint table and the 20 s / 30 s limits |
| 6 | **Ship**: icons, PWA manifest, Vercel and Neon, account creation | Added to the iPhone home screen and used for a real shot |

Tests, kept lean:

- Unit: hint, validation (decimal comma, inconclusive without time).
- Integration: one best per coffee and basket, cascade delete.
- End to end: sign in, add a coffee with a photo, add two shots, mark one best, see it on the list.

Deployment can be moved right after step 1 to test on the phone early.

## 8. Later: design

The app must look different from the gym app, at least in its colors. v1 gets its own neutral coffee-toned palette, with all colors as CSS variables in one place, so a later design pass stays cheap.
