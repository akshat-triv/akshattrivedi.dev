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
| `NUXT_PUBLIC_NEWSLETTER_API_BASE_URL` | Repository **variable** | Shared by Deploy (subscribe UI) and Newsletter notify (Edge Function base); empty hides UI and no-ops notify |
| `NEWSLETTER_PUBLISH_SECRET` | Repository **secret** | Same value as the Edge Function secret (notify only; never `NUXT_PUBLIC_*`) |

Never store `RESEND_API_KEY` or service-role keys in GitHub Actions. Until the notify var/secret are set, the notify workflow no-ops. Until `NUXT_PUBLIC_NEWSLETTER_API_BASE_URL` is set, production subscribe UI stays hidden. Full phased plan (local/gitignored): `docs/newsletter-feature-plan.md`. Keep production UI and Actions secrets gated until explicit owner approval.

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

### Article sidebar ads (AdSense)

Article left-rail ads are disabled by default (`runtimeConfig.public.adsMode: 'disabled'`). No AdSense requests run in `disabled` or `mock` mode. Planning doc (gitignored): `docs/google-adsense-PLAN.md`.

**Mock (local layout review only):**

```bash
NUXT_PUBLIC_ADS_MODE=mock pnpm dev
```

Optional per-article opt-out in Markdown frontmatter: `adsEnabled: false` (default `true`).

Live ad requests are fail-closed until Google Privacy & messaging / TCF signals permit serving. The footer exposes advertising privacy choices (CMP revocation when live messaging is loaded; otherwise a Privacy Policy deep link). Mock mode never loads AdSense. Live mode loads `adsbygoogle.js` only on eligible wide article views (requests paused until consent), pushes a single 300×600 unit, and never hides a filled unit on resize.

#### `ads.txt` and site verification

- Authorised seller file: `public/ads.txt` → served at `https://akshattrivedi.dev/ads.txt` after Deploy.
- Prefer **ads.txt** (and AdSense’s other supported methods) for ownership verification. Do **not** invent a site-verification meta token. If AdSense still requires a meta tag after ads.txt, supply the exact token and it can be added in a follow-up (verification metadata is not an ad placement).

#### Deploy repository variables (Phase 6 only)

| Variable | Default in Actions | Notes |
| --- | --- | --- |
| `NUXT_PUBLIC_ADS_MODE` | `disabled` | Never set `mock` in production. Set `live` only after explicit Phase 6 approval. |
| `NUXT_PUBLIC_ADSENSE_CLIENT` | empty | Public publisher id, e.g. `ca-pub-8568794476723955` |
| `NUXT_PUBLIC_ADSENSE_SIDEBAR_SLOT` | empty | Public display slot id, e.g. `7389068560` |

These are public identifiers, not secrets. Changing them requires a rebuild/redeploy (SSG bake-in).

#### Activation (owner only — Phase 6)

Prerequisites: AdSense site approved; Auto Ads **off**; Privacy & messaging published; Privacy Policy advertising section approved and live; Phases 1–5 accepted; explicit written go-ahead.

1. Set the three repository variables above (`ADS_MODE=live` plus client/slot).
2. Deploy via the normal **Deploy** workflow (push to `main` or `workflow_dispatch`).
3. Verify `https://akshattrivedi.dev/ads.txt`, one desktop sidebar unit on an eligible article when consent allows, and **no** ads on home/`/blog`/mobile/opted-out articles.
4. **Do not** click your own ads.

#### Rollback

1. Set `NUXT_PUBLIC_ADS_MODE=disabled` (or clear it) and redeploy.
2. Optionally pause/disable the unit or ad serving in the AdSense dashboard.
3. Keep Privacy & messaging / Privacy Policy advertising disclosures until advertising processing is fully discontinued.

#### Owner dashboard checklist (before live activation)

1. Privacy & messaging → create/publish a European regulations message for `akshattrivedi.dev` (Privacy Policy URL: `https://akshattrivedi.dev/privacy-policy`).
2. Create/publish US state regulations messaging if offered and applicable.
3. Confirm **Auto Ads remain disabled** (including overlays/anchors/vignettes); keep only the manual article sidebar unit.
4. After site verification/approval, preview consent UI (EEA/UK tooling or VPN).
5. Cloudflare: avoid bot challenges that block legitimate AdSense crawlers on public article URLs; do **not** weaken security globally—use targeted allowlists/skips only if AdSense crawl failures appear in the Policy centre.

## Scripts

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Local development server |
| `pnpm test` | Vitest unit and Nuxt component tests |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Nuxt TypeScript check |
| `pnpm generate` | Static site generation into `.output/public` |
| `pnpm preview` | Preview the last `pnpm generate` output |
| `pnpm release:dry-run` | Preview the next semantic-release version without publishing |
| `pnpm release` | Run semantic-release (CI only when enabled; prefer dry-run locally) |

Before opening a PR or deploying, run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm generate`.

## Publishing Markdown

1. Add a `.md` file under `content/blog/` (use `content/blog/drafts/` for unpublished drafts).
2. Include frontmatter validated by `content.config.ts`: required `title`, `description`, `date`, and `image` (`src` + `alt`); optional `updatedAt`, `tags`, `featured`, `draft`, and `adsEnabled` (default `true`; set `false` to opt out of the article sidebar ad).
3. Put cover and in-article images under `public/images/blog/`. Use Markdown images, `::article-figure{...}::` for captions, or `::article-gallery{...}::` for multiple images in the body.
4. Set `featured: true` to surface a published post in the homepage Highlighted Articles section.
5. Keep `draft: true` (or place the file under `drafts/`) until the post should ship. Drafts are excluded from production listings, routes, sitemap, RSS, and generate output.

Sample posts in the repo are clearly labeled as samples for local development and static generation.

## Static generation

```bash
pnpm generate
pnpm preview
```

Output is written to `.output/public` (including prerendered pages, `sitemap.xml`, `robots.txt`, and `rss.xml`). Public page URLs use a trailing slash (`/blog/`, `/blog/example-article/`) so they match GitHub Pages destinations. `pnpm preview` serves that folder; run `pnpm generate` first. After generate, `pnpm validate:seo` scans the static HTML and sitemap for trailing-slash, canonical, and internal-link issues.

## Releases

Versions are cut automatically from conventional commits on `main` by **semantic-release** (workflow: `.github/workflows/release.yml`). Deploy stays a separate workflow.

| Artifact | Convention |
| --- | --- |
| Git tag | `vX.Y.Z` |
| GitHub Release title | `Release vX.Y.Z` |
| `package.json` `version` + `CHANGELOG.md` | Committed on release with `[skip ci]` |

Release analysis follows standard conventional-commit rules (`fix` / `perf` / `content` → patch, `feat` → minor, breaking → major). Merge commits are fine; if the repo switches to squash merges, keep PR titles conventional.

**Released vs deployed:** the latest GitHub Release / tag / `package.json` version is the latest **released** source version. GitHub Pages is whatever the last successful **Deploy** published. Those can diverge (for example release succeeds while Deploy fails, or a content Deploy lands while Release no-ops).

### Enablement

Live publish is gated on the repository variable `SEMANTIC_RELEASE_ENABLED=true`. Until that is set:

- Pushes to `main` do not publish releases.
- You can still run **Release → workflow_dispatch** with `dry_run: true` (default) to preview.

Do not set `SEMANTIC_RELEASE_ENABLED` until Phases 1–3 are on `main` and a dry-run looks correct. Prefer the default `GITHUB_TOKEN`. If branch protection blocks the release bot, use a GitHub App installation token; use a PAT only as a last resort.

### Recovery (partial releases)

semantic-release is not fully atomic. If a release commit lands but the tag or GitHub Release is missing, inspect tags and Actions logs, then either finish the GitHub Release manually or delete the incomplete remote tag and re-run (safe here because this package is not published to npm). Do not delete tags for completed releases, and do not force-push `main`.

## GitHub Pages deployment

The site deploys from GitHub Actions on pushes to `main` (workflow: `.github/workflows/deploy.yml`). The workflow installs locked dependencies with pnpm, runs lint / typecheck / test, generates the static site, and publishes `.output/public`. A separate **Newsletter notify** workflow may run after a successful Deploy; it stays inactive until newsletter repository vars/secrets are configured (see Newsletter section above). A separate **Release** workflow may version the repo when `SEMANTIC_RELEASE_ENABLED` is set (see Releases above); it does not deploy Pages.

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
