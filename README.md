# Aura Monorepo Template

A full-stack starter: web PWA, native app, and REST API in one pnpm + Turborepo monorepo. Only the account basics are implemented: authentication (email + password, Google, token refresh, forgot/reset password), onboarding with Terms acceptance, and the signed-in user's profile, avatar, email/password, and preferences. Build your features on top of a working architecture.

## Tech stack

| Layer        | Tech                                                        |
| ------------ | ----------------------------------------------------------- |
| Web          | Next.js 16 (App Router), React 19, Tailwind 4, shadcn/Radix |
| Native       | Expo SDK 57, Expo Router, NativeWind v4                     |
| API          | Express 5 on Bun >=1.3, Pino, OpenAPI 3.1                   |
| DB           | PostgreSQL (Supabase), Drizzle ORM, drizzle-kit             |
| Auth         | Supabase Auth (email + Google), access and refresh tokens   |
| Storage      | Cloudflare R2 (presigned direct uploads), optional          |
| Analytics    | PostHog (browser + API, errors), optional                   |
| Shared types | `@repo/contract` (Zod schemas, drizzle-zod derived)         |
| API client   | Orval -> React Query + Axios (auto-generated)               |
| i18n         | i18next — Serbian (default), English                        |
| Build        | Turborepo, pnpm workspaces                                  |

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the directory map, data flow, and key decisions.

## What's included

- **API**: `auth` (signup, login, Google, signout, refresh, forgot/reset password), `users` (self, profile, email, password, avatar upload, onboarding, terms, preferences, admin CRUD with pagination), `health`. Outside services go through `src/adapters/` (Supabase, R2, PostHog).
- **DB**: `users` (profile, avatar key, onboarding and terms timestamps) and `user_preferences` tables (theme + language).
- **Web**: `/auth/{login,signup,forgot,reset,callback}`, `/onboarding` (profile + avatar + terms), protected `/` (home) and `/settings` (profile, email, password, theme + language, legal links), collapsible sidebar / mobile nav with log-out confirmation, Terms gate, PostHog, PWA manifest + offline page, 404 page.
- **Native**: `(auth)` login/signup, `(app)/(tabs)` home and settings, SecureStore tokens with refresh.

## Start a new project

Full step-by-step guide (Supabase setup, env values, troubleshooting): [README.init.md](./README.init.md). Short version:

1. Copy this folder and rename it. Search and replace `Aura` / `aura` (app name, `app.json` bundle IDs, token storage keys, `metadata` locale, R2 key prefix).
2. Install [Bun](https://bun.sh) >=1.3 (runs the API), then `git init` (if not already) and `pnpm install`.
3. Create a Supabase project. Copy the env templates and fill them in:
   - `apps/api/.env.example` → `apps/api/.env`
   - `apps/web/.env.example` → `apps/web/.env`
   - `apps/native/.env.example` → `apps/native/.env`
   - `packages/db/.env.example` → `packages/db/.env`
4. Create the first migration and apply it:

   ```bash
   pnpm db:generate --name init
   pnpm db:migrate
   ```

5. Generate the API client: `pnpm api-client:generate`.
6. Run it: `pnpm dev` (or `pnpm api`, `pnpm web`, `pnpm ios`, `pnpm android`).

Add `<WEB_APP_URL>/auth/reset` (password reset) and `<WEB_APP_URL>/auth/callback` (Google) to the Supabase Auth redirect URLs.

## Scripts

```bash
# Build & quality
pnpm build
pnpm lint
pnpm typecheck
pnpm format

# API client (run after any route/schema change)
pnpm api-client:generate

# Database
pnpm db:generate --name <name>   # Generate Drizzle migration files
pnpm db:push                     # Push schema to DB (dev)
pnpm db:migrate                  # Run pending migrations
pnpm db:studio                   # Drizzle Studio UI
```

`pnpm typecheck` relies on project references, so run `pnpm build` once on a fresh clone first.

## Tunnels

Expose local apps to the internet with `cloudflared`, e.g. for webhook or PWA testing:

```bash
cloudflared tunnel --url http://localhost:7007   # API
cloudflared tunnel --url http://localhost:3000   # Web
```

## Deploy

See [README.deploy.md](./README.deploy.md) for the Railway setup (API and web as two services).

The API service needs `RAILPACK_PACKAGES=bun@1.3` in its Railway variables. Without it, the build image has no Bun and the start command fails with `bun: not found`.

## Dev guide

See [AGENTS.md](./AGENTS.md) and [CLAUDE.md](./CLAUDE.md) for conventions and the step-by-step guide for adding a feature.
