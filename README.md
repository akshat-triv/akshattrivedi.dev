# akshattrivedi.dev

Personal portfolio and technical blog. Built with Nuxt 4, Nuxt Content, Sass, and static generation for GitHub Pages.

**Live site:** [https://akshattrivedi.dev](https://akshattrivedi.dev)

## Requirements

- Node.js 22+ (see `.nvmrc`)
- pnpm 11+ (see `packageManager` in `package.json`)

## Setup and development

```bash
pnpm install
pnpm dev
```

Open the printed local URL. Theme preference follows the system by default, persists after an explicit toggle, and bootstraps without a flash of the wrong mode.

### Google auth and article engagement (local)

Auth and live engagement are inactive unless Supabase public values are set. Copy `.env.example` to `.env` and set:

```bash
NUXT_PUBLIC_SUPABASE_URL="https://<project-ref>.supabase.co"
NUXT_PUBLIC_SUPABASE_ANON_KEY="<publishable-anon-key>"
NUXT_PUBLIC_ENGAGEMENT_API_BASE_URL="https://<project-ref>.supabase.co/functions/v1/article-engagement"
```

Use the same publishable anon key as chess when both features are enabled. Register `http://localhost:3000/auth/callback` (and production `https://akshattrivedi.dev/auth/callback`) in the Supabase Auth redirect allowlist. Google OAuth remains in Testing with an allowlisted user list until publishing status changes. The callback route is `/auth/callback`.

Operator notes (schema, Edge Function deploy, production enablement, adding providers): `docs/OAuth-Tutorial.md`. Keep production release gated until explicit owner approval.

### Newsletter (local)

Subscribe UI on Contact and the blog index stays hidden unless the newsletter Edge Function base URL is set. Copy `.env.example` to `.env` and set:

```bash
NUXT_PUBLIC_NEWSLETTER_API_BASE_URL="https://<project-ref>.supabase.co/functions/v1/newsletter"
```

The browser only calls the public Edge Function (subscribe / unsubscribe). Do **not** put `RESEND_API_KEY`, `NEWSLETTER_PUBLISH_SECRET`, or any service-role key in `NUXT_PUBLIC_*`, `.env` values shipped to the client, or the static bundle. Those secrets belong in the owner-deployed Supabase function environment (and, for notify only, GitHub Actions).

After a successful **Deploy** on `main`, `.github/workflows/newsletter-notify.yml` can detect newly added published Markdown under `content/blog/` and POST to `/api/notify`. Enable only at release with:

| Name | GitHub type | Notes |
| --- | --- | --- |
| `NUXT_PUBLIC_NEWSLETTER_API_BASE_URL` | Deploy repository **variable** | Baked into the static site at generate; empty keeps subscribe UI hidden |
| `NEWSLETTER_API_BASE_URL` | Newsletter notify repository **variable** | Same Edge Function base URL (used by the notifier workflow) |
| `NEWSLETTER_PUBLISH_SECRET` | Newsletter notify repository **secret** | Same value as the function secret |

Never store `RESEND_API_KEY` or service-role keys in GitHub Actions. Until notify vars/secrets are set, the notify workflow no-ops. Until the Deploy `NUXT_PUBLIC_NEWSLETTER_API_BASE_URL` variable is set, production subscribe UI stays hidden. Full phased plan (local/gitignored): `docs/newsletter-feature-plan.md`. Keep production UI and Actions secrets gated until explicit owner approval.

### Chess section preview

The homepage **Your Move** section is disabled by default (`runtimeConfig.public.chessMode: 'disabled'`).

**Mock (local interactive preview):**

```bash
NUXT_PUBLIC_CHESS_MODE=mock pnpm dev
```

In mock mode you can play Black against a deterministic in-memory mock (with predefined White replies). Moves stay in the browser and are never submitted as community play. Use the mock-only controls to refresh / retry, queue simulated failures, reset board fixtures, and override status / history panels.

**Live (Supabase-backed community game):**

```bash
NUXT_PUBLIC_CHESS_MODE=live \
NUXT_PUBLIC_SUPABASE_URL="https://<project-ref>.supabase.co" \
NUXT_PUBLIC_SUPABASE_ANON_KEY="<publishable-anon-key>" \
NUXT_PUBLIC_CHESS_API_BASE_URL="https://<project-ref>.supabase.co/functions/v1/chess-server" \
pnpm dev
```

Live mode fetches the current game and cumulative stats over HTTP and submits Black moves to the Edge Function when it is Black to move. Prefer `NUXT_PUBLIC_SUPABASE_ANON_KEY`; `NUXT_PUBLIC_CHESS_API_ANON_KEY` remains a fallback. Use staging test games for write testing. Optional: `NUXT_PUBLIC_CHESS_POLL_INTERVAL_MS` (default `30000`; set `0` to disable polling).

Do not enable `mock` or `live` for production deploys until release approval. Operator notes: `docs/chess-frontend-handoff.md`. Production enablement and rollback: `docs/chess-release.md`. Full phased plan: `docs/Chess-Feature-PLAN.md`.

Chess piece SVGs under `public/images/chess/pieces/` are the Sashité Western set (CC0). Provenance is recorded in `docs/chess-pieces-NOTICE.txt` (also shipped at `/notices/chess-pieces-NOTICE.txt`).

`chess.js@1.4.0` (BSD-2-Clause) powers legal moves and position snapshots; retain the notice in `docs/chess-js-NOTICE.txt` (also shipped at `/notices/chess-js-NOTICE.txt`).

## Scripts

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Local development server |
| `pnpm test` | Vitest unit and Nuxt component tests |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Nuxt TypeScript check |
| `pnpm generate` | Static site generation into `.output/public` |
| `pnpm preview` | Preview the last `pnpm generate` output |

Before opening a PR or deploying, run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm generate`.

## Publishing Markdown

1. Add a `.md` file under `content/blog/` (use `content/blog/drafts/` for unpublished drafts).
2. Include frontmatter validated by `content.config.ts`: required `title`, `description`, `date`, and `image` (`src` + `alt`); optional `updatedAt`, `tags`, `featured`, and `draft`.
3. Put cover and in-article images under `public/images/blog/`. Use Markdown images, `::article-figure{...}::` for captions, or `::article-gallery{...}::` for multiple images in the body.
4. Set `featured: true` to surface a published post in the homepage Highlighted Articles section.
5. Keep `draft: true` (or place the file under `drafts/`) until the post should ship. Drafts are excluded from production listings, routes, sitemap, RSS, and generate output.

Sample posts in the repo are clearly labeled as samples for local development and static generation.

## Static generation

```bash
pnpm generate
pnpm preview
```

Output is written to `.output/public` (including prerendered pages, `sitemap.xml`, `robots.txt`, and `rss.xml`). `pnpm preview` serves that folder; run `pnpm generate` first.

## GitHub Pages deployment

The site deploys from GitHub Actions on pushes to `main` (workflow: `.github/workflows/deploy.yml`). The workflow installs locked dependencies with pnpm, runs lint / typecheck / test, generates the static site, and publishes `.output/public`. A separate **Newsletter notify** workflow may run after a successful Deploy; it stays inactive until newsletter repository vars/secrets are configured (see Newsletter section above).

### Hosting

- Production URL: `https://akshattrivedi.dev`
- `SITE_URL` / `APP_BASE_URL` live in `app/utils/site.ts` (`https://akshattrivedi.dev` and `/`)
- `public/CNAME` contains `akshattrivedi.dev` so Pages keeps the custom domain on each deploy

### Repository settings

1. **Settings → Pages → Build and deployment → Source:** GitHub Actions.
2. **Custom domain:** `akshattrivedi.dev` with **Enforce HTTPS** enabled.
3. DNS should follow [GitHub’s custom domain docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site) (A/AAAA for apex, optional `www` CNAME).

Do not commit secrets, `.env` files, or `docs/Profile.pdf` into the public site. The deploy workflow only publishes the generated static output.

See `docs/PLAN.md` for the step-by-step implementation plan and `AGENTS.md` for scope and Definition of Done.
