# Coffee

A single-user espresso dial-in tracker. Next.js, plain `pg`, PostgreSQL, Better Auth (email and password, no public sign-up). Runs locally in Docker; Vercel and Neon later. See [SPEC.md](SPEC.md).

Status: sign-in, coffees with photos, shots with the best setting, a hint for the next shot and a shot timer. Not deployed yet.

## Run locally

Needs Docker with Compose.

```sh
docker compose up --build        # app on http://localhost:3001 (migrations run automatically)
```

In a second terminal, create the account (sign-up is disabled):

```sh
docker compose exec app npm run user:create -- <login> '<password>'
```

`docker compose down` stops the app and keeps the data; `docker compose down -v` deletes it.

## Check

```sh
docker compose run --rm tools npm run verify              # types, lint, unit tests, build
docker compose run --rm tools npm run test:integration    # uses coffee_test
sh scripts/e2e.sh                                         # own app and coffee_e2e database
```

After a package change run `docker compose run --rm tools npm ci`.
