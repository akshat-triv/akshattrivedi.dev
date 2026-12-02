# akshattrivedi.dev

Personal portfolio and technical blog. Nuxt 4 + Content foundation for [https://akshattrivedi.dev](https://akshattrivedi.dev).

## Requirements

- Node.js 22+ (see `.nvmrc`)
- pnpm 11+

## Setup

```bash
pnpm install
pnpm dev
```

## Scripts

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Local development server |
| `pnpm test` | Vitest smoke / unit tests |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Nuxt TypeScript check |
| `pnpm generate` | Static site generation |
| `pnpm preview` | Preview generated output |

## Publishing Markdown

Add articles under `content/blog/` with the frontmatter schema in `content.config.ts` (`title`, `description`, `date`, optional `tags` / `featured` / `draft` / `image`). Draft posts are excluded from production generates.

## Static generation

```bash
pnpm generate
```

Output is written to `.output/public`. Preview locally with `pnpm preview`.

## GitHub Pages deployment

The site deploys from GitHub Actions on pushes to `main` (workflow: `.github/workflows/deploy.yml`). The workflow installs locked dependencies with pnpm, runs lint / typecheck / test, generates the static site, and publishes `.output/public`.

### Repository settings

1. **Settings → Pages → Build and deployment → Source:** GitHub Actions.
2. **Custom domain:** `akshattrivedi.dev` (and optionally `www`).
3. Enable **Enforce HTTPS** after DNS verifies.

A root `public/CNAME` file ships with the generated site so the custom domain stays attached across Actions deploys. Production `app.baseURL` is `/` (custom domain / root Pages), not a project-pages subpath.

### DNS

Point the apex (and `www` if used) at GitHub Pages per [GitHub’s custom domain docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site). Typical setup:

- **A / AAAA** records for the apex → GitHub Pages IPs
- **CNAME** for `www` → `<user>.github.io` (or the Pages hostname GitHub shows)

Do not commit secrets, `.env` files, or `docs/Profile.pdf` into the public site. The deploy workflow only publishes the generated static output.

See `docs/PLAN.md` for the step-by-step implementation plan.
