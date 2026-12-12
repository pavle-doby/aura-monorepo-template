---
name: blazing
description: >
  Activates the Blazing (blp) agent stack: CodeGraph for codebase exploration
  and Ponytail for simplicity enforcement, plus the Supabase skills for DB work.
  Use when the user says "blazing", "blp", "use blp", "full stack mode", or
  "activate blazing". All tools stay active for the entire session.
---

<!-- Claude Code port of .opencode/skills/blazing/SKILL.md — keep the two in sync. -->

# Blazing

- Always start with `AGENTS.md` (loaded via `CLAUDE.md`; nested `AGENTS.md` files apply to their subtrees).
- Activate all tools simultaneously and keep them active for every response.
- Create new OpenCode configuration as `opencode.jsonc`, never `opencode.json`.
- When working in `apps/web/`, use the shadcn MCP for component or design-system context when needed.

## Active stack

**CodeGraph** — codebase exploration. Use the `codegraph_explore` MCP tool (or `codegraph explore "<query>"` in the shell) before grep/find or reading files.

**Ponytail** — simplicity enforcement (the `ponytail@ponytail` Claude Code plugin). Full intensity by default. YAGNI. Stdlib before custom. Native before deps. One line before fifty. No speculative abstractions.

### Ponytail skills — invoke by name when needed

| Skill              | When                                                         |
| ------------------ | ------------------------------------------------------------ |
| `/ponytail-review` | After writing code — hunt over-engineering, find what to cut |
| `/ponytail-audit`  | Whole-repo scan — ranked bloat list                          |
| `/ponytail-debt`   | Harvest `ponytail:` comments into debt ledger                |
| `/ponytail-gain`   | Show ponytail impact scoreboard                              |
| `/ponytail-help`   | Quick-reference for all ponytail commands                    |

### Supabase skills — load before DB / Supabase work

Installed via `npx skills` into `.agents/skills/` (tracked in `skills-lock.json`).

| Skill                              | When                                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------------------- |
| `supabase`                         | Any Supabase task — Auth, RLS, Storage, Realtime, Edge Functions, `@supabase/ssr`, errors |
| `supabase-postgres-best-practices` | Schema/column design, indexes, RLS policies, migrations, slow queries, locking            |

Repo rules override these skills:

- **Never run database commands** (`pnpm db:*`, `drizzle-kit`, `psql`, Supabase CLI/SQL, migrations, test queries). Where a skill says "run/verify", hand the command to the user.
- **Schema source of truth is Drizzle in `@repo/db-schema`** — apply the skills' SQL/RLS advice there, not as raw SQL against the database.

## Output attribution

Append only what you actually used:

- `codegraph_*` used → **CodeGraph 🐙**
- Ponytail active → **Ponytail 🐴**
- Supabase skill loaded → **Supabase ⚡**
- Blazing active → **Blazing 🔥**
