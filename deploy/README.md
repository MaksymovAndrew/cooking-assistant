# Production deployment

**Live:** https://cooking-assistant.app

This folder is the deployed shape of the stack - the repository is the source of truth for it, not the
machine. **No file here is applied by any pipeline** (see [Files in this folder](#files-in-this-folder)).

## How a release ships

**Trigger:** push a `v*` tag (e.g. `v2.0`) - only the maintainer does this. GitHub Actions
([.github/workflows/deploy.yml](../.github/workflows/deploy.yml)) then:

1. Builds the `cooking-backend` image ([backend/README.md](../backend/README.md#production-docker)) and pushes it to GHCR. It runs as the unprivileged `node` user - keep it that way. The one directory it writes is `/app/uploads` (the `uploads` named volume), which the image creates and hands to `node` itself: a volume mounted at a path the image lacks is created root-owned, and the first upload would fail.
2. Builds the `cooking-frontend` image ([frontend/README.md](../frontend/README.md#production-docker--node)), a Node process that renders pages on request on port 8080, and pushes it to GHCR.
3. Connects to the server over SSH and runs `/srv/bin/deploy.sh` ([deploy.sh](deploy.sh)): pull images, run migrations + seed as a one-shot compose container, start the stack, wait for **both** containers to report healthy, then fetch the API health check and the home page through Caddy (`--resolve` to 127.0.0.1, domains read from `/srv/edge/.env`) - and restore the previous `IMAGE_TAG` if any of that fails, waiting until the restored release is healthy again before reporting. Gating on the backend alone was enough while the frontend was static files; a render process can start and still serve nothing. After a healthy deploy it cleans up after itself: this project's images other than the current and the previous tag (the rollback target) are removed - never other projects' images, so no blanket `prune -a` - along with hand-made `*.bak-*` copies older than 14 days in `/srv/bin` and the stack directory.

Both build jobs run on `ubuntu-24.04-arm` and target `linux/arm64`. This is not optional: the server is ARM, an x86 image does not start on it at all, and emulating arm64 on an x86 runner is roughly twenty times slower. ARM runners are free for public repositories.

`workflow_dispatch` takes a tag input, so any published tag can be re-deployed or rolled back from the Actions tab without inventing a new one. It checks out `refs/tags/<tag>` and rebuilds that exact source, and only a real tag push moves the `latest` image tag. Deploys share one concurrency group, so a second one queues instead of overlapping, and both image builds reuse a GitHub Actions layer cache.

## Infrastructure

One self-hosted ARM server (Ubuntu 24.04, 2 OCPU / 12 GB, Frankfurt), everything in Docker.

- Shared entrypoint `/srv/edge`: Caddy on 80/443 with automatic Let's Encrypt certificates, importing one file per project from `sites/`. Adding a project never edits a shared file.
- Project stack `/srv/cooking-assistant`: `backend`, `frontend`, `postgres`, plus a `migrate` service behind the `tools` profile so `up` never starts it.
- **No application container publishes a host port.** Caddy reaches them over the external `edge` network by alias (`cooking-backend`, `cooking-frontend`); Postgres is reachable only from the project's own network. This is the actual protection for the database - Docker inserts its rules into `nat` ahead of the `INPUT` chain, so a published port is reachable regardless of the host firewall.
- **Uploaded photos live in the `uploads` named volume** on the backend (`MEDIA_DIR`, default `uploads` relative to the working directory, i.e. `/app/uploads` in the image). It outlives every container, and it is user content: `/srv/bin/backup.sh` has to archive it alongside the database dump, or a lost disk loses every photo.
- Images: `ghcr.io/<repo-owner>/cooking-{backend,frontend}` (owner resolved from `github.repository_owner` in the workflow, not hardcoded - it must track whoever currently owns the GitHub repo). The packages are public, so the server pulls them without registry credentials.
- DB: PostgreSQL 18 in a container. The volume is mounted at `/var/lib/postgresql`, not the pre-18 `/var/lib/postgresql/data` - PG18 moved its data directory to `/var/lib/postgresql/18/docker`, and the old path keeps working right up until the container is recreated, then the data is gone.
- Ops scripts on the server: `/srv/bin/backup.sh` (nightly 03:30 - dump, restore it into a throwaway database to prove it works, tar the `uploads` volume and check the archive against it, prune; its source is [backup.sh](backup.sh)) and `/srv/bin/status.sh` (one-shot health report: resources, platform, per-project; its source is [status.sh](status.sh), and it reads the domains from the proxy's `/srv/edge/.env`).

## Files in this folder

The deploy key is pinned server-side to a forced command, so the workflow can ask for a deploy and nothing else; it cannot copy a byte. Every file here is put on the server by hand, and a release that changes one carries that copy as a required manual step:

| File                                           | Goes to                                                                   |
| ---------------------------------------------- | ------------------------------------------------------------------------- |
| [deploy.sh](deploy.sh)                         | `/srv/bin/`                                                               |
| [docker-compose.yml](docker-compose.yml)       | `/srv/cooking-assistant/`                                                 |
| [status.sh](status.sh), [backup.sh](backup.sh) | `/srv/bin/`                                                               |
| [app-role.sql](app-role.sql)                   | nowhere - it is piped into `psql` (see [Database roles](#database-roles)) |
| [Caddyfile](Caddyfile)                         | `/srv/edge/sites/cooking-assistant.caddy`, followed by a reload           |

Caddy runs as a container, so the reload is `docker exec caddy caddy reload --config /etc/caddy/Caddyfile` - there is no `caddy` binary on the host, and `sudo caddy reload` only answers `command not found`.

Three of those copies bite. The compose file needs `DB_APP_USER` and `DB_APP_PASSWORD` in `.env` and the role behind them, so both come first: without them every `docker compose` command stops with an error, and a deploy with it. `deploy.sh` gates on the frontend reporting healthy, so copying it without the compose file that defines that health check makes every deploy roll back. And a proxy left on the wrong port reports a fully green deploy while every visitor gets a 502 - both container health checks run inside the project network, so nothing catches it.

## Database roles

Two roles, so a hole in the app cannot become a hole in the database:

- **The owner** (`DB_USER`) owns every table. Postgres, the `migrate` service, `backup.sh` and `status.sh` use it.
- **`cooking_app`** (`DB_APP_USER`) is what the running backend signs in as. It reads and writes rows and nothing else: no superuser, no schema changes, no access to the migration history. Compose puts it over `DB_USER`/`DB_PASSWORD` in the `backend` service only, so the owner's password is not in that container.

[app-role.sql](app-role.sql) creates the role and its rights, tables of future migrations included, and is safe to repeat. Run it from a checkout, so nothing is left on the server:

```bash
ssh <server> 'sudo docker exec -i cooking-assistant-postgres-1 psql -v ON_ERROR_STOP=1 -U <DB_USER> -d <DB_NAME>' < deploy/app-role.sql
```

It sets no password. Set one from `psql` on the server with `\password cooking_app`: the prompt hides it and only its hash is sent, so it reaches no history or log. The same value goes into `DB_APP_PASSWORD`.

**After restoring a dump, run app-role.sql again.** The dumps carry no roles or rights (`--no-owner --no-privileges`). On the same cluster the default privileges bring the rights back, the ones on the migration history included, which the script takes away again; on a new cluster the role does not exist at all and also needs its password.

## Logs and privacy

**The site keeps an access log, the API does not** (its request lines in `docker logs` carry the client network only, masked the same way). The `{$APP_DOMAIN}` block in the Caddyfile writes JSON lines to `/var/log/caddy/cooking-assistant.log` inside the Caddy container (`/srv/edge/logs` on the host), with client addresses masked to /24 (IPv6 /48) before they are written and the `X-Forwarded-For`, `X-Real-Ip` and `Forwarded` request headers dropped - Caddy is the edge, so those come from the visitor's side and can carry the full address; it rolls at 10 MB, keeps ten files and 90 days. That masking is the privacy decision - do not log full addresses, and there is no analytics script on the site.

## Runtime configuration

`/srv/cooking-assistant/.env` on the server, mode 600, never in the repo ([.env.example](.env.example) lists the keys): `JWT_SECRET_KEY`, `DB_*`, `NODE_ENV`, `CORS_ORIGIN`, `COOKIE_DOMAIN`, `LOG_LEVEL`, `MEDIA_DIR`, `RESEND_API_KEY`, `EMAIL_FROM` (transactional email for password-reset/email-verification links - both must be set together; the production backend has no logging-fallback safety net once real users depend on these flows, so treat them as required for prod even though they're optional in dev). Four of them are easy to get wrong:

- `DB_SSL=false` is **required**. Production defaults SSL on, and the co-located Postgres container serves no TLS, so the backend never starts without it.
- `TRUST_PROXY_HOPS=1` - exactly one proxy (Caddy) sits in front. Server-side rendering does not add a hop: Express reads the last `X-Forwarded-For` entry, which the nearest trusted proxy appends, so a rendered request is still attributed to the real visitor - **provided the frontend forwards that header** on every server-side call into the API. Dropping it would collapse all rendered traffic onto one client for the rate limiter.
- `CORS_ORIGIN` must match the site origin exactly. A wrong value is invisible to `curl`, which ignores the header, while every browser request is blocked - verify it in a browser or by reading `Access-Control-Allow-Origin` explicitly.
- `IMAGE_TAG` is rewritten by `deploy.sh` on every deploy, and pointing it back at the previous value is what a rollback is.

**Adding an env var:** add it to `backend/.env.example` AND [.env.example](.env.example), set the value in the server's `.env`, never commit values. Editing `.env` takes effect only after the container is recreated - the backend reads its environment once at startup.

**Cookie in production:** `httpOnly`, `secure` (auto when `NODE_ENV=production`), `sameSite: Lax`, `domain: .<app-domain>` (leading dot so the app and api subdomains share the session).

## Deploy auth

GitHub reaches the server with no password: an SSH key pinned server-side in `authorized_keys` to `command="/srv/bin/deploy.sh"` with no pty and no forwarding, so a leaked key can trigger a deploy and nothing else. The workflow's only argument reaches the script as `SSH_ORIGINAL_COMMAND` in the form `<owner> <tag>`, and both are validated there before use. The owner travels with every deploy rather than living in the server's `.env` because the GHCR namespace follows `github.repository_owner`: a repository transfer changes it, and a stale server-side copy breaks the deploy silently.

- GitHub repo secrets: `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `SSH_KNOWN_HOSTS`.
- GitHub repo variables: `API_DOMAIN` and `APP_DOMAIN` - baked into the frontend image as `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` at build time, so changing either address needs a rebuilt image, not a restart. The second is what canonical and social URLs resolve against; a build without it fails rather than shipping links to localhost.

## Uptime monitoring

Point any external uptime checker at `GET /api/health` on the API domain, on a 1-5 minute interval, alerting on a non-200 response. It is a public, unauthenticated liveness endpoint, so this is external configuration only. Nothing else restarts the app when it hangs: a managed platform used to probe it, and now nothing does.
