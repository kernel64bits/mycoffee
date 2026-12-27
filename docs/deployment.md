# Deployment

The app is deployed (step 6 of [SPEC.md](../SPEC.md)). Production is Vercel (app) and Neon (PostgreSQL), with its own GitHub repository, Vercel project, Neon database and auth secret, none shared with reps-tracker. The setup steps below are kept for a rebuild.

## Home screen (iPhone)

Open the production address in Safari, tap Share, then **Add to Home Screen**.

## Setup

1. Import the new repository in Vercel. Keep the default Build Command so the `vercel-build` script runs the migrations. `vercel.json` skips non-production builds.
2. Add Neon through the Vercel Marketplace. `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct) must exist for Production.
3. Set `BETTER_AUTH_URL` (the public production URL) and `BETTER_AUTH_SECRET` (sensitive) for Production only. Create the secret and keep a copy in the keychain:
   ```sh
   secret="$(openssl rand -base64 32 | tr -d '\n')"
   printf 'add-generic-password -U -s coffee-prod-auth-secret -a "%s" -w "%s"\n' "$USER" "$secret" | security -i >/dev/null
   printf %s "$secret" | vercel env add BETTER_AUTH_SECRET production --sensitive --yes
   unset secret
   ```
4. Store the **direct** Neon URL (from the Neon console, pooling off), typed at the prompt:
   ```sh
   security add-generic-password -s coffee-prod-db-url -a "$USER" -w
   ```
5. After the first deploy, create the account. Use a long password: the app accepts any length.
   ```sh
   ./scripts/admin.sh prod user <login>
   ```

`./scripts/admin.sh prod reset` wipes the database after a dry run and a confirmation. It removes the account too.
