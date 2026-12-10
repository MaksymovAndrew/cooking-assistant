# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, Cursor, Copilot and others) working in this repository. It holds the rules; the reference detail lives next to the code it describes:

| Topic                                                                 | Where                                    |
| --------------------------------------------------------------------- | ---------------------------------------- |
| API: architecture, auth, errors, database, data model, API reference  | [backend/README.md](backend/README.md)   |
| App: routing, rendering, state, modals, i18n, accessibility, testing  | [frontend/README.md](frontend/README.md) |
| Versioning, changelog, commits, PRs, CI gates, hotfixes, dependencies | [CONTRIBUTING.md](CONTRIBUTING.md)       |
| Production: pipeline, server, runtime config, deploy auth             | [deploy/README.md](deploy/README.md)     |
| End-to-end suite: shared accounts, rate limits, what each spec covers | [e2e/README.md](e2e/README.md)           |

Read the section for the area you are about to touch before writing code.

## Repository layout

Two-app monorepo, no workspaces - each side has its own `package.json`:

- [backend/](backend/) - Node.js + Express 5 + TypeScript + PostgreSQL (`pg`, raw SQL) API on port `3000`, clean (layered) architecture
- [frontend/](frontend/) - React 19 + TypeScript + Next.js 16 (App Router, server-rendered) on port `8080`, SCSS modules, Redux Toolkit + RTK Query
- [e2e/](e2e/) - Playwright suite; [deploy/](deploy/) - the production stack's files
- The root [package.json](package.json) drives both sides and holds the single shared project version; [CHANGELOG.md](CHANGELOG.md) is the single changelog. Licensed GNU AGPLv3.

## File size and where code lives

Read this before writing code: it answers "where does this go", so nothing has to be rediscovered by searching. When you brief another agent, point it here instead of restating it.

**Size.** The working norm is **100 lines per file and per function** (blank lines and comments not counted, tests exempt). ESLint's `max-lines`/`max-lines-per-function` sit at **250** on both sides - a hard ceiling that catches accidents, not a budget to spend. A file heading past 100 is holding something that belongs elsewhere: split it by cohesion (a sub-component, a hook, a util, a types module), never by cutting at an arbitrary line, and never with `eslint-disable` or an exception list.

**A component is markup.** It takes data, renders JSX and wires handlers - no business logic lives in it:

- pure logic (computing, formatting, mapping, validation rules, classifying an error) → a function in `utils/`, with its own test in `utils/__tests__/`
- state and effects → a hook in `hooks/`; the hook keeps the state, the rules it applies stay in `utils/` (`useRecipeFormValidation` → `utils/recipeFormValidation.ts`)
- a data shape used by more than one file → `types/`; a component's own props interface stays beside the component
- a large or repeated block of JSX → a sub-component in the same folder (`RecipeHero/RecipeHeroActions.tsx`)
- user-facing text → an i18n key; a magic number → a named constant; server data → an RTK Query endpoint

Anything written three times is extracted (rule of three), and a condition with 3+ parts becomes a named constant (a lint rule). A new util or hook ships with its test.

Frontend - `frontend/src/`:

| What                          | Where                                                                                                                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A route                       | `app/[locale]/(public)`, `(private)` or `(auth)` + `<route>/page.tsx`; its client island and route-only pieces beside it (`app/[locale]/(public)/recipe/[id]/RecipeDetailsView.tsx`) |
| A reusable component          | `components/<domain>/<Name>/` - `Name.tsx`, `Name.module.scss`, `index.ts`, `__tests__/` (`components/cards/ContentCard/`)                                                           |
| Generic UI primitives         | `components/ui/` (`Button`, `SearchField`, `StarRatingInput`)                                                                                                                        |
| Hand-authored icons           | `components/icons/`, one component per file                                                                                                                                          |
| State, effects, orchestration | `hooks/use<Thing>.ts`                                                                                                                                                                |
| Pure functions                | `utils/<topic>.ts` (`listOrder.ts`, `personName.ts`, `searchIngredients.ts`)                                                                                                         |
| Filter registries             | `utils/filters/` (see frontend/README.md "Search and filtering")                                                                                                                     |
| Shared types                  | `types/<domain>.ts` (`types/menuForm.ts`)                                                                                                                                            |
| Constants and route builders  | `constants/` - every path comes from `constants/routes.ts`                                                                                                                           |
| Server data                   | `redux/services/<domain>Api.ts`; optimistic cache patches in `<domain>Api.optimistic.ts`                                                                                             |
| Client state                  | `redux/slices/<domain>Slice.ts`, selectors in `redux/selectors/`                                                                                                                     |
| HTTP                          | `api/` only (never `axios` elsewhere); server-side requests through `api/server.ts`                                                                                                  |
| Copy                          | `i18n/locales/<locale>/<namespace>.json` - English first, then `pl`, `ru`, `uk` in the same change (see frontend/README.md "Translations")                                           |
| Styles                        | a co-located `.module.scss`; tokens, mixins and keyframes in `styles/`                                                                                                               |

Backend - `backend/src/`:

| What                                    | Where                                                                                                                                                                               |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An endpoint path                        | `constants/routes.ts` - never a literal in a router                                                                                                                                 |
| A router                                | `routes/<area>.routes.ts`, mounted in order by `routes/domainRouters.ts`                                                                                                            |
| An HTTP handler                         | `controller/<area>.controller.ts` (thin: read `req`, call a use case, respond)                                                                                                      |
| Request validation                      | `application/validation/<area>.schemas.ts`; shared field helpers in `common.schemas.ts`, query-string ones in `query.schemas.ts`                                                    |
| An operation                            | `application/use-cases/<area>/<Operation>.ts`                                                                                                                                       |
| A port (hasher, tokens, email, storage) | `application/ports/`, adapters in `infrastructure/`                                                                                                                                 |
| A domain invariant                      | `domain/entities/`; repository interfaces in `domain/repositories/`                                                                                                                 |
| SQL                                     | `infrastructure/persistence/pg/Pg<Area>Repository.ts`; a heavy method moves to `Pg<Area>Repository.<topic>.ts` as a function taking `pool`; filter clauses in `*FilterClause(s).ts` |
| Wiring                                  | `composition-root.<area>.ts`, assembled by `composition-root.ts`                                                                                                                    |
| Errors and server copy                  | `constants/errorCodes.ts` + `i18n/locales/<locale>/*.json` (every language)                                                                                                         |
| Tests                                   | `__tests__/` beside the unit; HTTP in `test/integration/`; real Postgres in `test/db-integration/`                                                                                  |

## Commands

From the repository root (all scripts are cross-platform):

```bash
npm install              # root + backend + frontend (postinstall)
npm start                # backend (3000) + frontend (8080) together
npm run verify           # the CI quick gate: format, lint, sonarjs, stylelint, typecheck, test:coverage, build
npm run test:db          # backend repositories against a real Postgres (Docker)
npm run test:e2e         # Playwright suite against a live dev stack (needs a local Postgres and RATE_LIMIT_MAX raised)
npm run migrate          # apply pending migrations; npm run seed loads reference data (idempotent)
```

Each quality command (`lint`, `typecheck`, `test`, `test:coverage`, `stylelint`, ...) also runs per side with `npm --prefix backend|frontend run <script>`.

## Tests

- A test pins behaviour: a business rule, a security guarantee, what a user sees, an HTTP or database contract. Never add one to raise coverage - the 80% gate on each side is a floor, not a target.
- Co-located `__tests__/<Unit>.test.ts(x)`, `it("should ...")`, `act` rather than `waitFor`; mock only what is necessary; no `as any`.
- Read the side's Jest config and setup file first, and build only from the helpers it already has: backend `toBeAppError`, `errorBody`, `catchError`, `buildTestApp`; frontend `renderWithRouter`, `makeTestStore`, the `mockedGet`/`mockedPost` client mocks. Details in each README's Tests section.
- Repository SQL is tested against a real Postgres (`test:db`), never with mock-pool SQL-string tests.

## Rules that hold everywhere

- **i18n is mandatory for every user-visible string in the frontend**, in English first and then `pl`, `ru` and `uk` in the same change - a completeness test fails otherwise. Server copy lives in the backend's own catalogs; an error is a code from `constants/errorCodes.ts`, mirrored in the frontend.
- **Every UI change is responsive and verified at the app's breakpoints, not desktop only** - match the existing SCSS breakpoint patterns (desktop 1280, tablet portrait/landscape, mobile portrait/landscape). Before calling UI work done, check it live at minimum on mobile portrait and desktop, plus tablet whenever the layout differs there.
- **Accessibility and colours live in the shared components and tokens** - build on `AppShell`, `BaseModal`, `FormField`, `MoveButtons` and the tokens in `styles/_tokens.scss` rather than around them. `--brand` is for fills, `--brand-text` for text; both themes meet WCAG AA, so check a new colour pairing in both.
- **No casts or escapes.** No `as any`, `as unknown as`, `@ts-ignore`, `eslint-disable` or empty `catch {}`; if a type resists, fix the type it comes from.
- **Comments are a last resort**: only for a genuinely non-obvious "why", in a few words on one line, plain `//` with a lowercase first letter (acronyms like JWT, SQL, URL keep their case). Never `//?` or `//!`.
- **Never hardcode credentials, API keys, tokens or passwords** - not in code, tests, scripts, docs, commit messages or PR text. Every secret is an environment variable read through `backend/src/config/env.ts`; a new one gets a key, without a value, in `backend/.env.example` (and `deploy/.env.example` when production needs it). The only tolerated in-code values are the local-dev database defaults in `env.ts` and test values generated at runtime.
- **Never hardcode real domains, emails or infrastructure identifiers**, even as fake test fixtures - use `example.com`, `localhost` or other placeholders. Synthetic test literals (passwords, tokens, ids) are fine inline in test files.
- The column `quantity_person_ingradient` keeps its misspelling on purpose - it is the real column name and appears verbatim in API responses.

## Architecture invariants

The full picture is in the two READMEs; these are the rules a change most often breaks.

Backend:

- Dependencies point inward: routes → controllers (thin, no try/catch) → use cases (`validate()` first, then orchestrate) → domain interfaces; all SQL lives in `infrastructure/persistence/pg/`. Wiring happens once, in `composition-root.ts`.
- A path is never a literal in a router - it lives in `constants/routes.ts`. One route path has exactly one handler.
- A domain rule lives in one layer: zod schemas describe request shape, entities keep invariants, and a client-supplied foreign key is checked in the use case (`assertIngredientsExist`, `assertReferenceExists`), never left to Postgres.
- Errors are codes, never message strings: a use case throws an `AppError` and `errorHandler` is the only place that writes an error response. Every translate call takes its locale explicitly.
- Filter SQL goes through `SqlFilterBuilder` and a clause registry, never by hand; user input in an `ILIKE` goes through `escapeLikePattern()`.
- A transaction lives inside one repository method, through `withTransaction`; a person's pantry, shopping list and cooking writes use `inPersonWriteTransaction`.
- Security layers are load-bearing, so none is dropped as redundant: the origin guard on writes, no `GET` that changes state, session and purpose tokens identifying themselves in both directions, the login timing decoy, every step of the photo pipeline. Each is explained in [backend/README.md](backend/README.md).

Frontend:

- All HTTP goes through `api/` and RTK Query (`redux/services/`) - never `axios` or a bare `fetch` elsewhere; server-side requests go through `api/server.ts`.
- A mutation invalidates every tag type its write touches on the server, including the cascades.
- Links use `components/ui/Link` and navigation uses `useAppRouter` - never `next/link` or `useRouter` directly (the unsaved-changes guard depends on it).
- Every modal goes through the `uiSlice` queue and renders only in `ModalRoot`; toasts are a separate queue.
- Filters are declared in the `utils/filters/` registries, never hand-rolled.
- Nothing that renders touches the global `i18next` instance: components use `useTranslation` and `useLocale`, helpers take `t` or the locale as arguments.
- A page is private because it lives under `(private)`; a public page answers a real 404 for a missing record, so no `loading.tsx` goes above a server-rendered route.
- A control whose behaviour is a click handler stays disabled until hydration; per-viewer state on a server-rendered page is read from the record, not the session.

## Database changes

Three kinds of change, and they are not the same thing:

1. **Runtime data** (a user creates a recipe) flows in through the API. Nothing to write.
2. **Reference data and the ingredient catalog** live in `backend/src/scripts/seed.ts` and `catalogData.json`; `npm run seed` upserts them on every deploy. No migration.
3. **A schema change** is a new SQL migration (`npm --prefix backend run migrate:create <name>`, raw SQL with `Up` and `Down`), committed with the code that uses the new shape. Never rename, edit or reorder an applied migration.

## Releases

The full process is in [CONTRIBUTING.md](CONTRIBUTING.md). The rules an agent must not break:

- Work on a `release/X.Y` branch from `main` (or `hotfix/X.Y.Z` for a small, understood fix). The pre-commit hook bumps the versions; never edit them by hand or use `npm version`.
- One commit = code + changelog entry under `## Unreleased`, written from the user's side; the release's last commit moves those entries under a dated `## x.y - YYYY-MM-DD` heading and leaves `## Unreleased` empty. A release with user-visible changes also adds a news entry to the TOP of `news.json` in every language.
- Commit title `<version>: <short description>`; PR body is `Added:` / `Fixed:` bullets in user language. No `Co-Authored-By` trailer, no AI attribution, no version tags - a `v*` tag deploys to production and only the maintainer creates one.
- Never commit to `main`, never push without the maintainer's explicit permission. `git skip-checks` is for ops-only commits and never when `backend/src` or `frontend/src` changes.
- Don't bump a major the `.github/dependabot.yml` ignore block holds back, or replace the `brace-expansion` overrides - [CONTRIBUTING.md](CONTRIBUTING.md#dependencies-and-toolchain) says why.

## Keeping the docs true

The docs are this file, [README.md](README.md), [CONTRIBUTING.md](CONTRIBUTING.md) and the READMEs in `backend/`, `frontend/`, `deploy/` and `e2e/`. A change that makes any statement in them wrong or incomplete updates it in the same commit - only the docs the change touches.

**A doc is edited, not appended to.** A fact that stopped being true is deleted, not followed by a correction. A fact already written elsewhere is linked, not repeated - each one has a single home, the README of the code it describes. History belongs in CHANGELOG.md and status or plans in the issue tracker; neither goes into a doc. A brand-new doc is warranted only when a subject has no home at all, and it is linked from the doc that should have covered it.
