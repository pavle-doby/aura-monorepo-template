# Architecture

High-level map of the monorepo. Each node is a workspace package or app; arrows indicate major dependency directions (consumers → providers).

```
aura-monorepo-template/           # pnpm + Turborepo monorepo
│
├── apps/                         # Deployable applications
│   ├── api/                      # REST API (Express 5, Bun >=1.3)
│   │   ├── src/adapters/         #   Clients for outside services (Supabase, Cloudflare R2, PostHog)
│   │   ├── src/modules/          #   auth, users, health
│   │   ├── src/middleware/       #   Auth (Supabase JWT), validation, roles, pagination, errors
│   │   ├── src/routes/           #   /api: public (/v1/auth, /v1/health) and private (/v1/users)
│   │   ├── src/openapi/          #   Generates openapi.json from code
│   │   └── openapi.json          #   OpenAPI 3.1 spec (generated, consumed by Orval)
│   │
│   ├── web/                      # Next.js 16 web app (React 19, App Router), installable PWA
│   │   ├── adapters/             #   Browser calls to outside services (PostHog, R2 uploads)
│   │   └── app/                  #   auth/[mode] (incl. Google callback), onboarding, home (/), settings
│   │
│   └── native/                   # Expo SDK 57 app (iOS/Android), second client of the same API
│       ├── src/app/              #   Expo Router: (auth) login/signup, (app)/(tabs) home/settings
│       └── metro.config.js       #   NativeWind + resolves @react-navigation/native from expo-router
│
├── packages/                     # Shared libraries (workspace:*)
│   ├── db-schema/                # Drizzle table + relation definitions (source of truth)
│   │   └── src/schemas/          #   users, user-preferences, enums, relations
│   ├── db/                       # Drizzle client, migrations (drizzle/), env
│   ├── contract/                 # Zod schemas + shared DTO types (drizzle-zod derived), typed errors
│   ├── api-client/               # Auto-generated React Query hooks (Orval)
│   │   ├── src/generated/        #   ⚠️ DO NOT EDIT — regenerate via pnpm api-client:generate
│   │   └── src/lib/apiClient.ts  #   Axios instance with bearer token + refresh
│   ├── shared/                   # Client hooks: API error → localized message, Zod locale
│   ├── i18n/                     # i18next for web, SSR and native (`react-native` export)
│   │   └── src/locales/{sr,en}/  #   Serbian (default) and English
│   ├── ui-web/                   # Web component library (shadcn/Radix, Tailwind 4)
│   ├── ui-native/                # React Native components (NativeWind v4, rn-primitives)
│   ├── ui-theme/                 # Design tokens shared by web and native
│   ├── eslint-config/            # Shared ESLint rules (base, next, react-internal)
│   └── typescript-config/        # Shared tsconfig presets (base, nextjs, react-library)
```

### API module organization

Each feature in `apps/api/src/modules/` follows the same layout:

```
<feature>/
├── routes/        # Express routers and middleware chain
├── controllers/   # Read res.locals, call service, send response
├── services/      # Business logic, typed errors
├── repository/    # Drizzle queries only
└── openapi/       # OpenAPI path registrations
```

### Adapters (outside services)

Every call to a service outside this repo goes through the app's `adapters/` layer and is imported from its barrel (`api/adapters` in the API, `@/adapters` in web). No other file imports a vendor SDK, builds a client, or calls a vendor URL.

| Adapter                        | App        | File                       | Service                         | SDK / transport                                       | Used in                                                                                             |
| ------------------------------ | ---------- | -------------------------- | ------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `supabase`                     | `apps/api` | `src/adapters/supabase.ts` | Supabase Auth                   | `@supabase/supabase-js`                               | `middleware/auth.ts` (token check), `modules/auth`, `modules/users` (email change, sign out others) |
| `createIsolatedSupabaseClient` | `apps/api` | `src/adapters/supabase.ts` | Supabase Auth (no session kept) | `@supabase/supabase-js`                               | reset password (`verifyOtp`), current-password checks for email / password changes                  |
| `r2Adapter`                    | `apps/api` | `src/adapters/r2.ts`       | Cloudflare R2 (S3 API)          | `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` | `modules/uploads` (presign, verify, delete), `users/services/toUserDto.ts` (public URLs)            |
| `posthogAdapter`               | `apps/api` | `src/adapters/posthog.ts`  | PostHog (server)                | `posthog-node`                                        | `server.ts` (request context, flush on exit), `middleware/error.ts` (exceptions)                    |
| `posthogAdapter`               | `apps/web` | `adapters/posthog.ts`      | PostHog (browser)               | `posthog-js`                                          | `instrumentation-client.ts` (init), auth forms + sign out (identify / reset), product events        |
| `r2Adapter`                    | `apps/web` | `adapters/r2.ts`           | Cloudflare R2 (presigned PUT)   | `XMLHttpRequest` (no SDK, no credentials)             | `hooks/use-image-upload.ts` (avatar)                                                                |

Image uploads use both R2 adapters: the API's `r2Adapter` signs a short-lived PUT URL, the web `r2Adapter.upload` sends the file straight to it, then the API verifies the stored object before saving its key. PostHog and R2 are optional: with their keys empty the API boots and every call is a no-op (PostHog) or fails on use (R2). The database (Supabase PostgreSQL) is reached through `@repo/db`, not an adapter.

## Auth flow

1. Client calls `POST /api/v1/auth/signup` or `/login`. The API authenticates with Supabase Auth, creates or reads the `users` row (plus `user_preferences`), and returns `{ user, preferences, accessToken, refreshToken }`.
2. Clients store the tokens (web: `localStorage`, native: SecureStore) and send `Authorization: Bearer <accessToken>`.
3. `handleAuth` verifies the token with Supabase on every private route and puts the Supabase user in `res.locals.user`.
4. On a 401 the Axios client calls `POST /api/v1/auth/refresh` once, retries, and otherwise signs the user out.
5. Forgot password emails a Supabase recovery link to `<WEB_APP_URL>/auth/reset`; the reset form posts the token hash and new password to `/api/v1/auth/reset-password`.
6. Google (web): `GET /api/v1/auth/google/url` returns Supabase's Google URL; Supabase redirects back to `<WEB_APP_URL>/auth/callback` with the session in the URL fragment, and the callback posts the tokens to `POST /api/v1/auth/google`, which creates the `users` row on first sign-in.
7. New accounts have no `username`, `onboardingCompletedAt`, or `termsAcceptedAt`. The web app's `OnboardingGuard` sends them to `/onboarding` (profile info + avatar + terms), and `TermsGate` blocks the app until the current `TERMS_VERSION` is accepted.

## Data flow

```
┌──────────────────────────────────────────────────────────────────┐
│  db-schema  ──(drizzle-zod)──▶  contract  ──▶  api (validation)  │
│      │                               │                           │
│      ▼                               ▼                           │
│     db  ◀──── api (queries) ◀──── Supabase PostgreSQL            │
│                   │                                              │
│                   ▼                                              │
│            openapi.json  ──(Orval)──▶  api-client                │
│                                            │                     │
│                                    ┌───────┴───────┐             │
│                                    ▼               ▼             │
│                                   web            native          │
└──────────────────────────────────────────────────────────────────┘
```

## Key decisions

| Decision         | Choice                                | Why                                                              |
| ---------------- | ------------------------------------- | ---------------------------------------------------------------- |
| API style        | REST + OpenAPI                        | Enables Orval code-gen; type-safe across all clients             |
| Auth             | Supabase Auth (JWT)                   | API client supplies and refreshes bearer tokens                  |
| DB               | Drizzle ORM + PostgreSQL via Supabase | Type-safe SQL-first; schema-to-Zod via drizzle-zod               |
| Schema ownership | `db-schema` → `contract`              | Single source of truth; prevents drift between DB and validation |
| API client       | Orval (code-gen)                      | `src/generated/` is always in sync with `openapi.json`           |
| Styling          | Tailwind 4 (web), NativeWind (native) | Shared token values via `ui-theme`                               |
| i18n             | i18next                               | Serbian default and English secondary                            |
| Build            | Turborepo                             | Task graph, caching, watch mode across all packages              |
