# End-to-end tests

Playwright smoke tests ([playwright.config.ts](../playwright.config.ts)), run from the repository root
with `npm run test:e2e`. They boot both dev servers (reusing an already-running `npm start` locally;
fresh servers in CI) and drive real login/CRUD flows through a Chromium browser. Not part of `npm test`
or the pre-commit hook - the suite has its own CI job instead.

## Rate limits

The suite is one client driving the whole API, and every server-rendered page adds its own calls on
top, so both the CI job and a local run need `RATE_LIMIT_MAX` well above the 300/min default - otherwise
the specs that run last fail with a 429.

## Shared accounts

`global-setup.ts` registers two shared accounts (`primary`/`viewer`) once per run and saves their
sessions via Playwright `storageState`; every spec besides `smoke.spec.ts` and
`session-revocation.spec.ts` reuses one of these (and a cookie-less context where it needs a guest)
instead of registering its own, keeping the whole suite's login/register traffic well under the auth
rate limiter - see [sharedAccounts.ts](sharedAccounts.ts).

A spec puts back what it changed on a shared account in `afterAll` (in a `finally` for
`language.spec.ts`, whose tests open their own contexts) through the helpers in [api.ts](api.ts),
straight through the API with its own session cookie - no spec tears down through the UI, since a
teardown that walks the UI fails along with the page it needs - so a run leaves the shared accounts as
it found them.

The config pins the browser locale to `en-US`, so the proxy never sends a run to the machine's own
language and the English labels the specs look for hold.

## Specs

- `smoke.spec.ts` - the golden path; one of only two specs that register their own account, since registration/login is the feature it exercises.
- `core-flows.spec.ts` - the edit/delete/theme-toggle flows, and reordering and removing a recipe's steps.
- `routes-smoke.spec.ts` - visits every route in [frontend/src/constants/routes.ts](../frontend/src/constants/routes.ts) (signed in, and the sign-in pages as a guest - reset-password and verify-email without a token, in their invalid-link state), checks that none of them scrolls sideways at 390px and that an unknown address and a recipe that does not exist answer a real HTTP 404, so a redesign that blanks a page fails here even without a dedicated flow test.
- `layout.spec.ts` - opens every page in all four languages at 320, 360, 375 and 1280px and measures it with [layoutDefects.ts](layoutDefects.ts): no sideways scroll, no text outside its box, no control label broken onto a second line, no scrolling below content that fits the screen. A failure names the language, the route, the width and the text.
- `shopping-list.spec.ts` - adds, reorders, ticks off and clears shopping list items.
- `diet-preferences.spec.ts` - avoids an allergen and an ingredient in the profile and checks the mark on the recipe card and page and the hide filter.
- `tags.spec.ts` - creates a private tag on a recipe, filters the list by it and deletes it.
- `language.spec.ts` - switches a guest's language from the header and a signed-in viewer's from Settings (saved to the account).
- `favourites.spec.ts` - favourites another user's recipe and menu through the hearts on the detail pages and cards, then finds them under the favourites filter and the profile tab.
- `guest-browsing.spec.ts` - browses as a fully anonymous visitor (the guest landing page, read-only detail pages, no session leaking in).
- `content-language.spec.ts` - writes a recipe and a menu in another language and checks the badge, the list filter and the edit form.
- `search-filter.spec.ts` - narrows My Recipes by its title search, by an ingredient picked in the Filters popover and by the in-pantry switch.
- `ownership.spec.ts` - verifies the public-read/owner-only-write contract on the page (another user sees the recipe and menu without their edit/delete controls, finds them in the public listings and gets a "can't be edited" page at their edit addresses; the server's own 404 on a non-owner's write is pinned by the route and repository tests).
- `pantry-history.spec.ts` - records each restock as its own purchase, edits and deletes one, throws out an expired one with the browser clock moved forward and then deletes the ingredient from the pantry entirely.
- `calories.spec.ts` - sets a daily goal, logs an intake from a recipe, finds it in today's total, the journal and the history, and deletes it.
- `photos.spec.ts` - adds, shows and removes a recipe photo and a profile photo through the real upload pipeline.
- `ratings.spec.ts` - rates another user's recipe, lists it under the top-rated filter, changes and takes back the vote, and checks the owner and a guest get no stars.
- `cooked-it.spec.ts` - checks a menu's missing ingredients and "Cooked it" against a real pantry (the missing ones listed and sent to the shopping list, a cooked recipe undone from the toast, the menu's panel updating without a reload once the menu is cooked, the cooking found in the history and undone from there, a recipe cooked step by step, an ingredient the pantry no longer has marked as skipped).
- `session-revocation.spec.ts` - signs one account in on two browsers, changes the password in one and checks the other is signed out while the first stays in, then does the same through "Sign out on other devices" (it registers its own account, since changing a shared account's password would end every other spec's session).
