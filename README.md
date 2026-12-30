# Cooking Assistant

A free cookbook for your home kitchen. Keep your recipes in one place, plan menus for the week, know
what is in your pantry and what is about to go off, and turn whatever is missing into a shopping list.
In English, Polish, Russian and Ukrainian.

**Try it:** https://cooking-assistant.app - browse without an account, sign up to keep your own.

<p>
  <img src=".github/screenshots/recipe.jpg" alt="A recipe on a desktop in the dark theme: photo, cooking time, calories and an ingredient list that scales with the portions" width="74%">
  <img src=".github/screenshots/phone.jpg" alt="The same recipe on a phone in the light theme" width="21.3%">
</p>
<p>
  <img src=".github/screenshots/recipes.jpg" alt="The list of recipes with photos, ratings, cooking time and calories" width="96%">
</p>

## What you can do

- **Recipes** - written step by step, with photos, ingredients that scale with the number of portions,
  cooking time and calories per portion. Cook mode shows one step at a time in large text and keeps the
  screen on. Rate other cooks' recipes, keep favourites, sort them with your own tags.
- **Menus** - put recipes together for breakfast, lunch or dinner. The app shows which ingredients you
  are missing and adds them to your shopping list in one go.
- **Pantry** - what you have, how much, when you bought it and when it expires, with a heads-up for
  what needs using soon. Mark a recipe or menu "Cooked it" and its ingredients come out of the pantry,
  oldest purchases first, with an undo and a history of what you cooked.
- **Shopping list** - tick items off as you shop, reorder them, clear what you bought.
- **Diet** - mark the allergens and ingredients you avoid; recipes that contain them are flagged and can
  be hidden.
- **Calories** - a daily goal and a food log filled straight from recipes and menus.
- **Search and filters** - by name, type, ingredient, cooking time, calories, rating, language, or "only
  what I can cook with what I have". Every filtered view is a link you can share.
- **Four languages** - the whole app, emails included, in English, Polski, Русский and Українська. Every
  recipe and menu shows the language it is written in, and the lists filter by it.
- **Light and dark theme**, on phones, tablets and desktops. Install it to your home screen, and use it
  with a keyboard or a screen reader.

## Run it locally

You need Node 26+, PostgreSQL 14+ (CI and production run 18), and a Postgres client (pgAdmin / DBeaver / psql).

```bash
# 1. Clone
git clone <repository-url>
cd cooking-assistant

# 2. Database - create an EMPTY database (its name must match DB_NAME in backend/.env)
#    pgAdmin:  right-click Databases -> Create -> Database -> <your DB_NAME>
#    or psql:  psql -U <DB_USER> -c "CREATE DATABASE <DB_NAME>;"

# 3. Backend env
cp backend/.env.example backend/.env     # PowerShell: Copy-Item backend/.env.example backend/.env
#    fill in JWT_SECRET_KEY (and DB_* if your Postgres differs from the defaults)
#    generate a secret: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 4. Install (root postinstall installs backend + frontend too)
npm install

# 5. Build the schema and load starter data
npm run migrate     # create all tables (node-pg-migrate)
npm run seed        # load reference + sample data (idempotent)

# 6. Run both apps
npm start
```

Open http://localhost:8080, register, and you are in. `npm start` also serves on your local network,
so the same URL (with your machine's IP instead of `localhost`) works from a phone on the same Wi-Fi.
The database guide (schema changes, seeding, rollbacks) is in [backend/README.md](backend/README.md).

## For developers

The rest of this file is about the code. [AGENTS.md](AGENTS.md) holds the rules for working on it, and [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md)
go into each app.

### Layout

```
cooking-assistant/
├── package.json     orchestration scripts (concurrently)
├── CHANGELOG.md     single changelog for the whole project
├── AGENTS.md        rules for AI coding agents (also useful for humans)
├── CONTRIBUTING.md  versioning, commits, PRs and CI gates
├── e2e/             Playwright smoke suite (npm run test:e2e, see e2e/README.md)
├── deploy/          production stack files (see deploy/README.md)
├── backend/         Express + PostgreSQL API on :3000  (see backend/README.md)
└── frontend/        React + Next.js app on :8080       (see frontend/README.md)
```

It is a plain monorepo - no workspaces. The root `package.json` only holds `concurrently` and a few
scripts. See [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md) for
per-app detail.

### Root scripts

```bash
npm install              # installs root + backend + frontend (postinstall hook)
npm start                # boot backend + frontend together (alias: npm run dev)
npm run start:backend    # backend only (tsx watch -> :3000)
npm run start:frontend   # frontend only (next dev -> :8080)
npm test                 # run both Jest suites
npm run verify           # full local gate: format:check + lint + sonarjs + stylelint + typecheck + test:coverage + build
npm run test:e2e         # Playwright smoke suite; boots both dev servers itself, or reuses a running npm start
npm run test:db          # backend repository tests against a real Postgres (needs Docker running)
npm run bump             # set the shared release version by hand (normally happens automatically on commit)
```

### Versioning, releases and deployment

The whole project shares ONE version, kept in the root [package.json](package.json), and there is ONE
[CHANGELOG.md](CHANGELOG.md). A release bumps `backend/package.json` and/or `frontend/package.json` only for
the side it changed, so a package version means "the last release this package changed in". The bump
happens on its own when you commit on a `release/X.Y` branch.

[CONTRIBUTING.md](CONTRIBUTING.md) covers the whole workflow: branches, commits, pull requests, the
changelog, the CI gates and the hotfix flow.

Deployment is tag-triggered: a `v*` tag builds both Docker images for `linux/arm64`, pushes them to GHCR
and deploys them to a self-hosted ARM server behind Caddy, rolling back on its own if a health check
fails. The deployed stack and how it is run are described in [deploy/README.md](deploy/README.md).

### Tech stack

- Frontend: React 19, TypeScript, Next.js 16 (App Router), Redux Toolkit + RTK Query, SCSS modules, axios, i18next + react-i18next (four languages, one URL prefix each), Recharts; server-rendered by a Node process in production
- Backend: Node.js, TypeScript, Express 5, `pg`, `node-pg-migrate`, `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `zod`, `helmet`, `pino`, `tsx` (dev) / `tsup` + `node` (prod)
- Database: PostgreSQL 18, running as a container next to the app
- Infra: Docker multi-stage builds (arm64), GHCR, GitHub Actions, Docker Compose on a self-hosted ARM server, Caddy with automatic HTTPS
- Tests: Jest on both sides (backend ts-jest + Supertest, frontend next/jest + React Testing Library + jsdom, 80% coverage gate each) plus a Playwright e2e suite and a Testcontainers real-Postgres repository suite

Docker must be running locally for the Testcontainers suite; GitHub-hosted CI runners already have it.

## License

[GNU AGPLv3](LICENSE). You're free to use, modify, and self-host this project. The one condition:
if you run a modified version as a network service (e.g. your own hosted copy), you must make that
modified source available to its users too - the AGPL closes the loophole plain GPL leaves for
software running behind a server rather than being distributed.

Copyright (c) 2026 Andrew Maksymov, Milana Pershyna.

This program is free software: you can redistribute it and/or modify it under the terms of the GNU
Affero General Public License as published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version. It is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A
PARTICULAR PURPOSE. See the [GNU Affero General Public License](LICENSE) for more details.
