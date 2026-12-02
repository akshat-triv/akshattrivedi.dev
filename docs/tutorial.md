# Writing blog articles

This guide covers how to create, illustrate, feature, and publish articles for [akshattrivedi.dev](https://akshattrivedi.dev). Markdown under `content/blog/` is the source of truth — do not hardcode article lists in Vue components.

## Quick start

1. Add a Markdown file under `content/blog/` (or `content/blog/drafts/` while unpublished).
2. Fill in required frontmatter (`title`, `description`, `date`, `image`).
3. Put cover and in-article images in `public/images/blog/`.
4. Write the body in Markdown (plus the custom figure/gallery components when needed).
5. Set `featured: true` if the post should appear in the homepage Highlighted Articles section.
6. Keep `draft: true` (and/or keep the file in `drafts/`) until you are ready to ship.
7. Preview with `pnpm dev`, then verify with `pnpm generate` before deploying.

## Where files live

| Path | Purpose |
| --- | --- |
| `content/blog/*.md` | Published (or soon-to-publish) articles |
| `content/blog/drafts/*.md` | Work-in-progress drafts |
| `public/images/blog/` | Cover images and in-article assets |
| `content.config.ts` | Collection wiring |
| `app/utils/blog.ts` | Frontmatter schema, featured limit, draft helpers |

### File naming and URLs

- Use kebab-case filenames that match the intended slug, for example `building-reliable-vue-applications.md`.
- The collection prefix is `/blog`, so that file is served at `/blog/building-reliable-vue-applications`.
- Files under `content/blog/drafts/` become paths like `/blog/drafts/notes-on-edge-caching`. Prefer moving a finished draft out of `drafts/` when publishing so the public URL stays clean.

## Frontmatter reference

Every article must start with YAML frontmatter. The schema is defined in `app/utils/blog.ts` and enforced by the `blog` collection in `content.config.ts`.

### Required fields

| Field | Type | Notes |
| --- | --- | --- |
| `title` | string | Displayed on cards, the article page, and SEO title |
| `description` | string | Short summary for previews, Open Graph, and listings |
| `date` | ISO date (`YYYY-MM-DD`) | Publication date; used for sorting (newest first) |
| `image` | object | Cover image with `src` and `alt` (both required) |

### Optional fields

| Field | Type | Default | Notes |
| --- | --- | --- | --- |
| `updatedAt` | ISO date | — | Shown in article SEO metadata when present |
| `tags` | string[] | `[]` | Topics on the article page and blog cards |
| `featured` | boolean | `false` | Include in homepage Highlighted Articles |
| `draft` | boolean | `false` | Hide from public listings, detail routes, sitemap, and RSS |

### Minimal template

```yaml
---
title: 'Your Article Title'
description: 'One or two sentences summarizing the post for cards and SEO.'
date: '2026-12-03'
tags:
  - Vue
  - TypeScript
featured: false
draft: true
image:
  src: '/images/blog/your-article-title-cover.svg'
  alt: 'Describe the cover image for accessibility and SEO'
---

Opening paragraph that sets context.

## First section

Body content here.
```

### Cover image (`image`)

`image` is required for every article. It is used on:

- Homepage Highlighted Articles
- Blog index cards
- Article detail page header
- Open Graph / social preview metadata

Rules:

- Store the file under `public/images/blog/`.
- Reference it with a root-relative public path, for example `/images/blog/my-post-cover.svg`.
- Always provide meaningful `alt` text.
- Prefer a consistent naming pattern: `<slug>-cover.<ext>`.

SVG, PNG, JPEG, and WebP are all fine. Keep covers lightweight; they appear above the fold on several surfaces.

## Writing the body

Standard Markdown works: headings, paragraphs, lists, links, blockquotes, tables, inline code, and fenced code blocks.

Tips that match how the site renders articles:

- Start with a short lead paragraph after the frontmatter (avoid duplicating the title as an `#` heading — the page already renders `title` from frontmatter).
- Use `##` / `###` headings for structure. A table of contents appears automatically when there are at least two eligible headings.
- Prefer clear, scannable sections over very long unbroken blocks.
- Keep line length readable; long code blocks and tables are styled to avoid horizontal page overflow, but still prefer wrapping or trimming where possible.

### Syntax-highlighted code

Use fenced blocks with a language tag:

````md
```ts
export function isPublished(draft?: boolean) {
  return draft !== true
}
```
````

## Images in the article body

Put assets in `public/images/blog/`, then choose one of three patterns.

### 1. Simple Markdown image

Best for a single image with no caption:

```md
![Collection to static HTML flow](/images/blog/nuxt-content-collection-flow.svg)
```

Always include alt text.

### 2. Captioned figure (`::article-figure`)

Use the custom Content component when you want a caption (and optional dimensions):

```md
::article-figure{src="/images/blog/vue-component-boundaries.svg" alt="Diagram of page, feature, and composable layers" caption="Keep page routes thin and shared logic in tested seams."}
::
```

Supported props:

| Prop | Required | Notes |
| --- | --- | --- |
| `src` | yes | Public path under `/images/blog/` |
| `alt` | yes | Accessible description |
| `caption` | no | Shown under the image |
| `width` / `height` | no | Optional sizing hints |

### 3. Multi-image gallery (`::article-gallery`)

Group related images in a responsive grid (1 or 2 columns):

```md
::article-gallery{label="Static generation diagrams" columns="2"}
![Collection to static HTML flow](/images/blog/nuxt-content-collection-flow.svg)

![Prerendered public routes](/images/blog/static-route-discovery.svg)
::
```

You can also nest `::article-figure` children inside a gallery when captions matter.

| Prop | Default | Notes |
| --- | --- | --- |
| `label` | `Article images` | Accessible group label |
| `columns` | `2` | `1` or `2` |

## Featured articles (portfolio Highlighted Articles)

The homepage **Highlighted Articles** section sits directly under the hero. It is fed by published posts with `featured: true`.

### How selection works

1. Article must be published (`draft: false`, and not excluded as a production draft source).
2. Frontmatter must set `featured: true`.
3. Results are sorted by `date` descending.
4. Only the newest **3** featured posts are shown (`FEATURED_ARTICLES_LIMIT` in `app/utils/blog.ts`).

### How to feature a post

```yaml
featured: true
draft: false
```

### How to unfeature

Set `featured: false` (or omit it — default is `false`). The post remains on `/blog` and at its article URL; it simply leaves the homepage highlight row.

### Practical guidance

- Feature only posts you want visitors to discover first.
- If more than three posts are featured, the three newest win; older featured posts still appear on the blog index.
- Drafts never appear in Highlighted Articles, even if `featured: true`.

## Drafts and publishing

There are two complementary draft mechanisms. Use both for safety.

### 1. Frontmatter flag

```yaml
draft: true
```

Query helpers always filter `draft: false` for listings, featured queries, article detail, sitemap, and RSS — including in local development UI lists that use those helpers.

### 2. `content/blog/drafts/` folder

In production (`NODE_ENV=production` / `pnpm generate`), files matching `blog/drafts/**` are excluded from the Content collection entirely. That keeps unfinished Markdown out of generated payloads and routes, not only out of filtered queries.

### Recommended workflow

1. Create the file in `content/blog/drafts/` with `draft: true`.
2. Iterate locally with `pnpm dev` (drafts remain available in the Content source during development).
3. When ready to publish:
   - Move the file to `content/blog/<slug>.md`.
   - Set `draft: false`.
   - Confirm `date` (and `updatedAt` if republishing a major revision).
   - Set `featured: true` only if you want it on the homepage.
4. Run `pnpm generate` and confirm the article HTML exists under `.output/public/blog/...` and that no draft path was generated.

### What drafts are excluded from

- Homepage Highlighted Articles
- `/blog` listing
- Article detail pages (404 / not found for unpublished content in production behavior)
- `sitemap.xml`
- `rss.xml`
- Production static generate output for `content/blog/drafts/**`

Never put confidential material in the public repository, even as a draft.

## SEO and discovery (automatic)

You do not need to edit sitemap or RSS by hand. For published articles, the site generates:

- Page title and description from frontmatter
- Canonical URL based on the production site URL
- Open Graph tags, including the cover `image.src`
- `article:published_time` from `date`, and `article:modified_time` from `updatedAt` when set
- Inclusion in `sitemap.xml` and `rss.xml`

Make `description` and cover `alt` text accurate — they surface in previews and accessibility tooling.

## Checklist before publishing

- [ ] Filename is kebab-case and matches the intended public slug
- [ ] Required frontmatter is complete and valid
- [ ] Cover image exists at `public/images/blog/...` and `image.alt` is meaningful
- [ ] In-article images use public paths and alt text
- [ ] `draft: false` and the file is outside `content/blog/drafts/`
- [ ] `featured` is set intentionally (`true` only if it should appear under the hero)
- [ ] Tags are concise and relevant
- [ ] Article looks good in both light and dark mode (`pnpm dev`, toggle theme)
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm generate` succeed
- [ ] Generated output includes the new article and excludes drafts

## Local commands

```bash
pnpm dev        # write and preview locally
pnpm generate   # static build used in production
pnpm preview    # serve .output/public after generate
```

Before opening a PR or deploying, run:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm generate
```

## Examples in the repo

Study these sample posts while learning the patterns:

- `content/blog/building-reliable-vue-applications.md` — featured post with a captioned figure and a code block
- `content/blog/static-sites-with-nuxt-content.md` — featured post with figure + gallery
- `content/blog/drafts/notes-on-edge-caching.md` — draft used to verify exclusion behavior

Replace sample articles with real writing when the blog launches; keep new posts labeled clearly if they are still placeholders.
