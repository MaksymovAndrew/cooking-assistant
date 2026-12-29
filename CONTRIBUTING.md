# Contributing

How a change gets from a branch to production: versioning, the changelog, commits and pull requests,
and the checks that guard them. [AGENTS.md](AGENTS.md) holds the short rules; this file is the full
detail.

## Versioning

The whole project shares ONE version, stored in the root [package.json](package.json). It increments by one each release (for example `1.3 -> 1.4`).

A release also bumps `backend/package.json` and/or `frontend/package.json` up to the shared number, but only for the side(s) actually changed. An untouched side keeps its old number. So a package version is a marker of "the last release in which this package changed" and may skip numbers - it is NOT strict SemVer.

Worked example:

- `1.2` changed only the backend: `backend` went to `1.2`, `frontend` stayed on its previous number.
- `1.3` changed both: both went to `1.3`.
- A later `1.5` that changes only the backend takes `backend` straight to `1.5` (skipping `1.4`, which it was not part of); `frontend` stays where it was.

The version takes care of itself. The pre-commit hook runs [scripts/release-version.mjs](scripts/release-version.mjs) in `precommit` mode: on a `release/X.Y` branch it reads the target from the branch name, sets the root `package.json`, raises only the side(s) with changes vs `main`, syncs the lockfile `version` fields, and `git add`s whatever it rewrote so the bump rides along in that same commit (silent no-op when everything already matches; runs even under `SKIP_CHECKS=1`, unlike the other checks; a manual mid-release patch like `3.3.1` in the root wins over the branch default). A `hotfix/X.Y.Z` branch (see [Hotfix flow](#hotfix-flow) below) is the same mechanism with the exact patch version already in the branch name, so there's nothing to guess. `npm run bump` (optionally `-- 3.4` or `-- 3.9.1`) runs the same logic manually. Do not use `npm version` or edit version fields by hand.

## Changelog

There is ONE changelog: root [CHANGELOG.md](CHANGELOG.md). There are no per-package changelogs.

1. Each release is a `## x.y - YYYY-MM-DD` heading containing `### Backend` and/or `### Frontend` subsections. Omit the subsection for a side that was not touched.
2. While work is in flight, add entries under the top `## Unreleased` heading; at release time, move them into a new dated version heading and leave `## Unreleased` empty.
3. Write entries from the user's perspective, not the code's. Good: "Filter recipes by cooking time range". Bad: "Add `time_min`/`time_max` query params to `/api/recipes-by-filters`".
4. Use Keep a Changelog wording where it helps (`Added`, `Changed`, `Fixed`, `Removed`, `Security`), but the `### Backend` / `### Frontend` split is the primary structure here.
5. **Every release with user-visible changes also gets an entry in [frontend/src/i18n/locales/en/news.json](frontend/src/i18n/locales/en/news.json)** and in the same file of every other language - the in-app "What's new" popup, read by [frontend/src/utils/newsItems.ts](frontend/src/utils/newsItems.ts). Add ONE new key to the TOP of `items` (object key order = display order, newest first - `getLatestReleaseDate()` reads the first entry for the "N new" badge, so a key added anywhere else silently breaks it) dated with the release date, with a short title and a one/two-sentence description in the same friendly, non-technical tone as the existing entries. Curate, don't transcribe: one news entry can summarize several related CHANGELOG bullets (e.g. password reset + email verification + change password all became one "Password reset & email verification" entry in 3.4); skip internal/technical fixes with no user-facing effect. A release with no user-visible changes (ops/infra only) gets no news entry.

## Commits and pull requests

One commit = code change + version bump + changelog update. Bundle them together.

A release is normally SEVERAL such commits, not one - split the work into logical portions (a feature, a fix, a refactor) and commit each on its own, all on the same `release/X.Y` branch under one PR. The PR is squash-merged, so the commit count costs nothing downstream. The version hook only rewrites files on the first commit of the branch; every later commit is a silent no-op, so nothing special is needed for portion two onward. The PR description always covers the whole release, not the latest commit.

Message format: `<version>: <short description>` - the shared target version, for example:

```
1.4: add cooking-time filter to the recipe list
1.5: fix menu deletion leaving orphaned rows
```

Optionally note the side when only one changed: `1.4 (frontend): ...`. The version in the message lets a blame view show which release a line landed in.

Hard rules:

- Do NOT create git tags for versions. Exception: a `v*` deploy tag (e.g. `v2.0`) triggers the production deploy pipeline (see [deploy/README.md](deploy/README.md)) - only the maintainer creates these.
- Do NOT add a `Co-Authored-By` trailer to commits.
- Do NOT commit directly to `main`. Branch from `main`, named after the release (for example `release/1.4`), commit there, push, and open a PR for review.

Preferred git commands:

```
git switch main             # switch to existing branch
git switch -c release/X.Y   # create and switch to new branch
git add .                   # stage all changes
git push origin release/X.Y # push branch (no -u flag)
```

### PR description

Keep the body short and to the point - what was **added** and what was **fixed**, nothing else. Two optional bulleted sections; omit either if it has nothing:

```
<version>: <same text as the commit title>

Added:
- <new capability, in user-facing language>

Fixed:
- <bug fixed, in user-facing language>
```

PR title = the commit title (`<version>: <description>`). One bullet per change, in plain language (what it means for a user, not the code). Default to just `Added`/`Fixed`; only reach for `Changed`/`Removed`/`Security` if a change is genuinely neither. No verification/"Checks" line, no AI-tool or Co-Authored-By attribution.

## Quality gates

CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs on every PR and on push to `main`:

- `format` - a Prettier check over the whole repository (code, styles, JSON, YAML, Markdown);
- `lint-e2e` - the root ESLint config and `typecheck:e2e` for the Playwright suite;
- `backend` - one npm script per matrix task: `lint`, `typecheck`, `lint:sonarjs`, `test:coverage` with the 80% gate, and `test:db`, the Testcontainers real-Postgres repository suite, which manages its own container through the runner's Docker daemon;
- `frontend` - `lint`, `typecheck`, `lint:sonarjs`, `stylelint`, `test:coverage`, and `build` with `NEXT_PUBLIC_SITE_URL` set to a placeholder;
- `e2e` - the Playwright suite against both dev servers and a `postgres:18-alpine` service after migrate/seed, with the browser cached between runs ([e2e/README.md](e2e/README.md)).

Every job has a `timeout-minutes`; a newer push cancels a PR's older run, never a run on `main`. Every third-party action is pinned to a full commit SHA with its version in a trailing comment - Dependabot's `github-actions` updates move both together, so never replace a SHA with a bare tag. A `ci-success` job aggregates all of them and is the single required check - all must be green to merge.

The same quick suite runs locally before a commit via the Husky `pre-commit` hook (lint-staged + both sides' typecheck/lint/sonarjs/`test:coverage`, plus frontend stylelint and the e2e lint/typecheck); lint-staged hands backend and frontend files to their own ESLint/Stylelint through [scripts/run-tool.mjs](scripts/run-tool.mjs), which spawns the tool without a shell so route folders like `[locale]` and `(public)` reach it intact on every OS. `pre-push` both blocks pushing straight to `main` and runs the frontend build. `npm run verify` reproduces the CI gates locally in one command (e2e/db-integration are deliberately excluded - run `test:e2e`/`test:db` separately when Docker is available). Hosted SonarCloud is not wired up (no `SONAR_TOKEN`); the local `sonarjs` lint covers the static-analysis role for now.

### Escape hatch for ops-only commits

Never use it when touching `backend/src` or `frontend/src`.

- `git skip-checks commit -m "<msg>"` / `git skip-checks push origin <branch>` - the convenient form. `git skip-checks <cmd>` is a repo-local alias (in `.git/config`, NOT global; auto-installed on `npm install` via `scripts/setup-skip-alias.mjs`) that runs the command with `SKIP_CHECKS=1`. Scoped to that one command and works in any shell - a plain `git commit` afterwards runs the full checks as usual. Use only for pure ops-only changes: `.github/workflows/`, `.husky/`, docs, changelog.
- Under the hood, `SKIP_CHECKS=1` on a commit skips all local pre-commit checks AND, via the `prepare-commit-msg` hook, auto-stamps `[skip-checks]` onto the commit subject so every CI job behind the gate skips too; `ci-success` still passes (`skipped != failed`), so the PR can merge. On a push it also skips the pre-push frontend build (`SKIP_HOOKS=1` stays as a backward-compat alias). The direct-push-to-main block in `.husky/pre-push` is a policy guard and is NOT bypassed by either flag.
- In CI a `gate` job reads the head commit message (it checks out the PR head sha, since `pull_request` events carry no `head_commit`) and the other jobs skip when it finds `[skip-checks]` - unless the change touches `backend/src` or `frontend/src`, in which case the gate ignores the marker with a warning and everything runs. So the commit marker is authoritative on both `push` and PR - the PR title does not need it. The PR title is still honored as a fallback. CI re-evaluates per push, so the tip commit of the latest push decides.

### Hotfix flow

For an urgent patch where the fix is small and well-understood, branch as `hotfix/3.9.1` (exact three-part version, matched by regex in both the hooks and [scripts/release-version.mjs](scripts/release-version.mjs)) instead of `release/X.Y`. This is fully automatic - no `SKIP_CHECKS`/`git skip-checks` needed:

- `pre-commit` still auto-bumps the version (the branch name already is the exact target, nothing to guess), but runs **only typecheck** (backend, frontend, `typecheck:e2e`) instead of the full lint/test/stylelint suite - a real check still blocks a broken commit, just a fast, narrow one.
- `prepare-commit-msg` auto-stamps `[skip-checks]` on the commit, but a hotfix touches application code, so the CI gate ignores the marker and the PR gets the full run before it can merge. The branch saves time locally, not in CI.
- `pre-push` auto-skips the frontend build.
- Everything else is unchanged: still a PR into `main` (the `pre-push` direct-to-main block is not bypassed), still no version tags.

This is a narrower, unconditional trigger than the ops-only escape hatch above - it fires on branch name alone, with no file-path check. That's a deliberate trade: typecheck is the one guardrail kept in every case, on the reasoning that a genuine hotfix is small enough for that to be a meaningful signal. Don't use a `hotfix/*` branch to sneak untested application logic past review - if the change is more than a narrowly-scoped, already-understood fix, use a normal `release/X.Y` branch and get the full gate.

## Dependencies and toolchain

- **The Node runtime is one version everywhere**: `.nvmrc` (read by CI through `.github/actions/setup`), both Dockerfiles (`node:26-alpine`) and the three `engines` fields. `@types/node` follows that major, not the newest Node - Dependabot ignores its majors, so bump it together with the runtime.
- **Some majors are held back on purpose** - the `ignore` block in [.github/dependabot.yml](.github/dependabot.yml) lists them. A held major moves only when every package it touches supports it, and all three `package.json` files move together in one maintenance release: splitting the monorepo across two linter or compiler majors is worse than waiting. Re-check the upstream blockers before assuming one is still stuck.
- All three `package.json` files pin `brace-expansion` per major line (`brace-expansion@1`/`@2`/`@3`) to the backported releases that fix GHSA-mh99-v99m-4gvg. Do NOT "fix" this with a blanket `"brace-expansion": "^5"` override - 5.x switched to a named export and old `minimatch@3` does `require("brace-expansion")` expecting the function itself, which crashes ESLint with `expand is not a function`.
- `backend/` and `frontend/` also override `glob` (and `minimatch` inside `test-exclude`), because Jest 30 asks for vulnerable versions; drop them once Jest itself moves on.
- Commit lockfiles and tool configs. `package-lock.json` (root/backend/frontend) and `eslint.config.js` are tracked - committing them keeps installs reproducible and lets CI run `npm ci`.
- The root `postinstall` hook (`npm --prefix backend install && npm --prefix frontend install`) means a single `npm i` at the root populates all three `node_modules`. Don't add a separate `install:all` script. All scripts are cross-platform (plain node CLIs, no shell-specific syntax), so they behave identically on Windows, macOS and Linux.

## License

Licensed **GNU AGPLv3** ([LICENSE](LICENSE)). [LICENSE](LICENSE) is the official text and nothing else, so GitHub recognises it; the copyright notice lives in the README's License section and the authors in the three `package.json` `contributors` fields. Keep the three `license` fields (`AGPL-3.0-or-later`) and the README section in step with the LICENSE file if it ever changes.
