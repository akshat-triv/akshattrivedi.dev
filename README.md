# akshattrivedi.dev

Personal portfolio and technical blog. Built with Nuxt 4, Nuxt Content, Sass, and static generation for GitHub Pages.

**Current live URL (temporary):** [https://akshat-triv.github.io/akshattrivedi.dev/](https://akshat-triv.github.io/akshattrivedi.dev/)  
**Planned custom domain:** `https://akshattrivedi.dev`

## Requirements

- Node.js 22+ (see `.nvmrc`)
- pnpm 11+ (see `packageManager` in `package.json`)

## Setup and development

```bash
pnpm install
pnpm dev
```

Open the printed local URL. Theme preference follows the system by default, persists after an explicit toggle, and bootstraps without a flash of the wrong mode.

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

The site deploys from GitHub Actions on pushes to `main` (workflow: `.github/workflows/deploy.yml`). The workflow installs locked dependencies with pnpm, runs lint / typecheck / test, generates the static site, and publishes `.output/public`.

### Current hosting (project Pages)

Until the custom domain is purchased, the site is configured for the repository subpath:

- `SITE_URL` / `APP_BASE_URL` live in `app/utils/site.ts`
- Live site: `https://akshat-triv.github.io/akshattrivedi.dev/`
- No `public/CNAME` (custom domain not attached yet)

Local `pnpm dev` / `pnpm preview` serve under `/akshattrivedi.dev/` to match production.

### Repository settings

1. **Settings → Pages → Build and deployment → Source:** GitHub Actions.
2. Leave **Custom domain** empty for now.
3. After buying `akshattrivedi.dev`, follow the switch checklist below.

### Switching to akshattrivedi.dev later

1. In `app/utils/site.ts`, set `SITE_URL = 'https://akshattrivedi.dev'` and `APP_BASE_URL = '/'`.
2. Add `public/CNAME` containing `akshattrivedi.dev`.
3. In GitHub: Settings → Pages → Custom domain → `akshattrivedi.dev`, then enable **Enforce HTTPS** after DNS verifies.
4. Point DNS (A/AAAA for apex, optional `www` CNAME) per [GitHub’s custom domain docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).
5. Update any tests that assert the temporary project Pages values.

Do not commit secrets, `.env` files, or `docs/Profile.pdf` into the public site. The deploy workflow only publishes the generated static output.

See `docs/PLAN.md` for the step-by-step implementation plan and `AGENTS.md` for scope and Definition of Done.
