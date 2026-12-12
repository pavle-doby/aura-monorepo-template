@AGENTS.md

# Claude Code Notes

AGENTS.md (imported above) and the scoped `AGENTS.md` files in `apps/` and `packages/` hold the coding rules. This file adds repo context that those files don't cover. Keep rules in AGENTS.md so OpenCode and Claude share them.

## Where to look first

| Question                              | Source                                                                        |
| ------------------------------------- | ----------------------------------------------------------------------------- |
| Package map, data flow, key decisions | [ARCHITECTURE.md](ARCHITECTURE.md)                                            |
| Deployment (Railway, two services)    | [README.deploy.md](README.deploy.md)                                          |
| Intentional shortcuts                 | `// ponytail:` comments mark deliberate simplifications; read before "fixing" |

## Verifying changes

- **There is no test suite.** Verify with `pnpm typecheck`, `pnpm lint`, and `pnpm build` (or filter: `pnpm turbo build --filter=api...` / `--filter=web...`, which is exactly what CI runs on `main`).
- `apps/api` has no `typecheck` or `lint` script; `pnpm turbo build --filter=api...` (`tsc`, after building the packages it references) is its type check. A bare `pnpm --filter api build` reports TS6305 when the packages' `dist/` is stale.
- Pre-commit runs `lint-staged` (eslint --fix + prettier) through Husky.

## End-to-end feature workflow

A full-stack feature touches the layers in this order:

1. `packages/db-schema` table/enum/relation → ask the user to run `pnpm db:generate --name <name>` (never run it yourself).
2. `packages/contract/src/<feature>/` schemas, types, and `ErrorCode<Feature>` enum.
3. For each new error code: `packages/shared/src/consts/<feature>ErrorMessages.ts` + `errors.<feature>.*` keys in **both** `en` and `sr` locales.
4. `apps/api/src/modules/<feature>/`: repository → service → controller → routes → openapi. Mount in `src/routes/apiRoutes.ts` (private) or `apiPublicRoutes.ts` (public), and import the openapi file in `src/openapi/spec.ts`.
5. `pnpm api-client:generate` (regenerates `apps/api/openapi.json` then Orval hooks); re-export any new tag module from `packages/api-client/src/index.ts`.
6. Web UI in `apps/web/app/<route>/` with the generated hooks, plus `en`/`sr` translations.

## API request pipeline (`apps/api/src/server.ts`)

- Web-app routes are under `/api`. `apiPublicRoutes` mounts first with no auth; then `app.use("/api", handleAuth, apiRoutes)`, so **every private route already gets `handleAuth` at the mount**.
- New webhooks that verify a signature need the raw body: mount a raw-body parser for that path **before** `app.use(express.json())` in `server.ts`.
- Middleware: `validate`, `validateRole` (admin), `pagination`, `error` (typed errors → JSON). Logging uses Pino (`src/logger`).
- Inside the API, `api/*` is a path alias for `apps/api/src/*`.
- Feature code always goes in `modules/<feature>/`.

## `@repo/shared` (no AGENTS.md of its own)

Client-side helpers used by the web app:

- `hooks/errors`: `useErrorHandlingForm`, `useErrorHandlingQuery`, `useErrorHandlingAction` map API `ErrorCode`s to localized messages.
- `hooks/i18n/useZodLocale` and `utils/zod/getZodLocale`: localized Zod errors.
- `consts/*ErrorMessages.ts`: per-feature `Record<ErrorCode…, {title, message}>` maps, combined in `allErrorMessages.ts`.

## Environment & local dev

- Env templates: `apps/api/.env.example` (Supabase, `DATABASE_URL`, CORS, `WEB_APP_URL`, optional R2 + PostHog), `apps/web/.env.example` (`NEXT_PUBLIC_API_URL`, optional PostHog, `NEXT_PUBLIC_SITE_URL` for the legal pages, `NEXT_PUBLIC_FILES_URL`), `apps/native/.env.example` (`EXPO_PUBLIC_API_URL`), and `packages/db/.env.example` (`DATABASE_URL`). Add new vars to the matching `.env.example`.
- Ports: API `7007` (`SERVER_PORT`; Railway sets `PORT` instead), web `3000`. Web calls `http://localhost:7007/api`.
- Exposing local apps (webhooks, PWA on a device): `cloudflared tunnel --url http://localhost:7007`.
- Web i18n routing runs through `apps/web/proxy.ts` (Next 16 "proxy", formerly middleware) using `createProxy` from `@repo/i18n/server`. Add new static assets to its matcher exclusions.
- PWA: the service worker is `apps/web/public/sw.js` (offline page + icon cache), registered by `providers/pwa-provider.tsx` in production.
- Signed-in web pages go through `NavigationLayoutProvider`, which runs `OnboardingGuard` (unfinished onboarding → `/onboarding`) and `TermsGate` (blocks the app until the current `TERMS_VERSION` is accepted). Native has neither yet.

## Gotchas

- `drizzle-zod@0.8.3` is patched (`patches/`, declared in `pnpm-workspace.yaml`). Account for the patch if you bump drizzle-zod.
- `apps/native` (Expo SDK 57) It uses NativeWind v4 + Tailwind 3 through `@repo/ui-native`, while web uses Tailwind 4; the only shared piece is the token values in `@repo/ui-theme`.
- Installs are hoisted (`nodeLinker: hoisted` in `pnpm-workspace.yaml`; pnpm 11 ignores `.npmrc` for this). Native singletons (React, safe-area-context, svg) are pinned in its `overrides` so unpinned peers don't pull a second version; bump them there with the Expo SDK. `npx expo-doctor` in `apps/native` catches new duplicates.
- `pnpm` 11 and Node >=22 are required (`packageManager` / `engines`). `apps/api` runs on Bun >=1.3 (`bun src/server.ts`); Node still runs pnpm, turbo, `tsc`, and the web/native apps.
