# Portfolio and Blog v1 Implementation Plan

## Agreed decisions (will be written into AGENTS.md before coding)

- **Starting point:** existing GitHub repo `https://github.com/akshat-triv/akshattrivedi.dev.git` (Nuxt 4.5 + Content 3 + pnpm scaffold only).
- **Package manager:** pnpm (lockfile already present).
- **Production URL:** `https://akshattrivedi.dev` with `baseURL: '/'` (custom domain / root Pages).
- **Contact links:** LinkedIn, Medium, and GitHub profile (`https://github.com/akshat-triv`). **Do not** publish email.
- **Homepage sections (v1):** Hero → Highlighted Articles → About and Expertise → Professional Journey → Contact / Connect.
- **Omit:** Selected Projects; all pre-Maersk roles; newsletter; comments; Supabase.
- **Professional Journey:** Maersk only (SDE Intern → Associate Software Engineer → Software Engineer). Titles/dates from Profile.pdf; copy adapted from summary only—no invented metrics.
- **Blog content for v1:** a small set of clearly labeled **sample** Markdown articles under `content/blog/` so listing, featured, and detail routes are exercisable.
- **Resume:** `docs/Profile.pdf` is a **dev-only** reference. No public download link. Keep it out of the public site and prefer gitignoring it if the repo is public.
- **Quality checks:** `@nuxt/eslint` + TypeScript strictness; Vitest + `@nuxt/test-utils` for automated tests per step; manual acceptance checklists you run in the browser.
- **RSS:** include a simple static RSS feed of published posts (low complexity, high value).

## Current baseline

Remote scaffold includes: `nuxt` ^4.5.2, `@nuxt/content` ^3.15.2, `pnpm-lock.yaml`, default Content catch-all (`app/pages/[...slug].vue`), demo `Alert`/`Counter`, sample `content/index.md` / `content/about.md`, and a large `public/assets/PortfolioHeroBGCover.png`. Plan replaces the Content-as-pages demo with portfolio pages + a typed `blog` collection.

Local workspace today: [`AGENTS.md`](AGENTS.md) + [`docs/Profile.pdf`](docs/Profile.pdf). First execution step syncs git remote into this workspace and merges those docs.

## Architecture (v1)

```mermaid
flowchart TB
  subgraph pages [Pages]
    Home["/"]
    BlogIndex["/blog"]
    Article["/blog/slug"]
  end
  subgraph data [Data]
    PortfolioData["app/data/portfolio.ts"]
    BlogMd["content/blog/*.md"]
    ContentConfig["content.config.ts blog collection"]
  end
  subgraph shared [Shared]
    Layout["layouts/default.vue"]
    Theme["theme composable + colors.scss"]
    Tokens["semantic CSS variables"]
  end
  Home --> Layout
  BlogIndex --> Layout
  Article --> Layout
  Home --> PortfolioData
  Home --> ContentConfig
  BlogIndex --> ContentConfig
  Article --> ContentConfig
  ContentConfig --> BlogMd
  Layout --> Theme
  Theme --> Tokens
```

## Execution protocol

1. On your instruction (e.g. "do Step 1"), implement **only** that step.
2. Run that step’s automated tests / checks.
3. You verify the listed manual test cases.
4. Only then move to the next step.

Do not implement ahead of your go-ahead.

---

## Step 0 — Record decisions and publish the plan

**Objective:** Persist agreed scope in [`AGENTS.md`](AGENTS.md) and write [`docs/PLAN.md`](docs/PLAN.md) as the working task list.

**Scope:** Update homepage section list (drop Projects; Maersk-only journey); hosting URL; pnpm; contact link policy; sample blog policy; resume handling; RSS in v1; test strategy notes. Write this plan into `docs/PLAN.md`.

**Outcome:** Docs match the contract for all later steps.

**Acceptance / tests:**
- Manual: AGENTS.md and PLAN.md reflect every locked decision above; v1 out-of-scope items remain explicit.
- No application code changes.

---

## Step 1 — Sync repo and foundation tooling

**Objective:** Work from the existing Nuxt scaffold with required v1 dependencies and project hygiene.

**Scope:**
- Clone/pull `akshat-triv/akshattrivedi.dev` into the workspace; preserve local `AGENTS.md`, `docs/PLAN.md`, `docs/Profile.pdf`.
- Confirm pnpm; add Sass, `three`, `animate.css`, `@nuxt/eslint` (or equivalent), Vitest + `@nuxt/test-utils`.
- Set `nuxt.config.ts`: `ssr: true`, `site` / runtime config for `https://akshattrivedi.dev`, `app.baseURL: '/'`.
- Remove demo-only Content pages/components that conflict with the target structure (`Counter`, `Alert`, root `content/*.md` catch-all as the primary router).
- Add `.nvmrc` (Node LTS aligned with Nuxt 4), gitignore for `.output`, Profile.pdf if agreed, and a minimal README stub if needed.
- Scaffold empty target dirs per AGENTS structure without fake features.

**Outcome:** `pnpm install`, `pnpm dev`, and `pnpm test` (smoke) succeed on a clean foundation.

**Automated tests:**
- Smoke test: Nuxt test environment boots.
- Assert `package.json` package manager / scripts include `dev`, `generate`, `test`, `lint`, `typecheck` as configured.

**Manual tests:**
- `pnpm install` and `pnpm dev` load without errors.
- No leftover demo Counter/Alert on any route.

---

## Step 2 — Design tokens, global styles, and theme system

**Objective:** Establish visual identity and accessible light/dark theming.

**Scope:**
- [`app/assets/scss/colors.scss`](app/assets/scss/colors.scss) semantic tokens (bg, surface, text, muted, border, link, accent, focus, feedback) for light and dark.
- [`app/assets/scss/main.scss`](app/assets/scss/main.scss): reset, typography (distinct non-default fonts via `nuxt/fonts` or equivalent—not Inter/Roboto/Arial/system-only), spacing, base elements.
- Theme composable: system default, explicit user preference in `localStorage`, no FOUC (inline bootstrap script), respect `prefers-reduced-motion` globally.
- Accessible theme toggle wired later in layout; implement toggle control here or as a small component ready for header.

**Outcome:** Theme switches correctly; tokens are the only color source.

**Automated tests:**
- Unit tests for theme preference resolution (system / light / dark) and persistence helpers (with mocked storage).
- Assert reduced-motion media query hook behavior if exposed.

**Manual tests:**
- Toggle light ↔ dark; refresh retains choice.
- Clear preference; system preference is respected.
- No flash of wrong theme on hard reload.
- Contrast of text/links/focus rings meets WCAG AA intent in both modes.

---

## Step 3 — Global layout (header, main, footer)

**Objective:** Shared chrome for all pages.

**Scope:**
- [`app/layouts/default.vue`](app/layouts/default.vue)
- Header: brand/home link, nav (Home, Blog), theme toggle; usable on small screens (simple nav, no heavy menu framework).
- Footer: LinkedIn, Medium, GitHub only (no email).
- [`app/app.vue`](app/app.vue) uses `NuxtLayout` + `NuxtPage`.
- Placeholder homepage and `/blog` route shells so layout can be verified.

**Outcome:** Every page shares consistent navigation and footer links.

**Automated tests:**
- Component tests: header links to `/` and `/blog`; footer exposes the three approved external links with `rel` appropriate for external anchors; theme toggle has an accessible name.

**Manual tests:**
- Keyboard tab through header/footer; focus visible.
- Mobile width: nav remains usable.
- Brand link returns home; Blog navigates correctly.

---

## Step 4 — Blog content collection and sample articles

**Objective:** Typed Nuxt Content blog collection with drafts excluded from production.

**Scope:**
- Replace default catch-all content collection with a typed `blog` collection in [`content.config.ts`](content.config.ts) (`title`, `description`, `date`, `updatedAt?`, `tags`, `featured`, `draft`, `image?`).
- Add 2–3 sample posts under `content/blog/` (at least one `featured: true`, one `draft: true` for exclusion testing).
- Shared query helpers / composable for published vs featured lists (limit configurable, default 3).
- Verify Content v3 production draft exclusion (source filter or equivalent)—do not rely on client filtering alone.

**Outcome:** Published posts queryable; drafts absent from production generate output.

**Automated tests:**
- Collection schema validation rejects missing required fields (if testable via config/utils).
- Query helper returns only non-draft posts; featured query respects `featured` + sort by date desc + limit.
- Generate or content dump test: draft slug not present in production payload/routes (step may complete fully in Step 10/12 if generate is heavier—minimum: unit-level filter tests here).

**Manual tests:**
- Sample frontmatter matches AGENTS schema.
- Draft file exists in repo but is not linked from any UI once listing exists.

---

## Step 5 — Homepage Hero + Three.js visual

**Objective:** First viewport: identity + tasteful 3D, content-first.

**Scope:**
- [`app/pages/index.vue`](app/pages/index.vue) composes sections; implement Hero only in this step.
- Hero: name, role, concise intro from Profile summary (adapted), links (Blog internal; LinkedIn/GitHub/Medium as appropriate).
- Client-only Three.js abstract geometric scene; colors from CSS variables; lazy load; reserved layout space; static fallback for reduced motion / WebGL failure; pause when hidden; full dispose on unmount.
- Selective Animate.css entrance that respects reduced motion and does not hide content without JS.
- Remove unused heavy `PortfolioHeroBGCover.png` unless deliberately reused as fallback (prefer lightweight CSS/SVG fallback).

**Outcome:** Hero is complete and performant enough for mobile.

**Automated tests:**
- Hero renders name/role/intro from portfolio data module in a component test (SSR-friendly text).
- Fallback UI present when a `reducedMotion` / `forceFallback` prop or equivalent is set (Three path not required in jsdom).

**Manual tests:**
- Desktop: subtle motion / pointer interaction; theme change updates scene colors.
- Enable reduced motion: static fallback, no continuous animation.
- Mobile: layout stable, no horizontal overflow, page remains scrollable (no scroll hijack).
- Leave tab / scroll away: no runaway GPU (rendering pauses when not visible).

---

## Step 6 — Highlighted Articles section

**Objective:** Featured posts immediately after Hero.

**Scope:**
- Home section querying featured published posts (limit 3).
- Shared article card/list item component (title, description, date, link).
- Link to full `/blog` listing.
- Empty state if none featured.

**Outcome:** Hero → Highlighted Articles with no intervening section.

**Automated tests:**
- Section renders featured items from mocked query data; omits drafts.
- "View all" / blog link points to `/blog`.
- Empty state when list is empty.

**Manual tests:**
- Featured sample post appears; draft does not.
- Links open correct article routes (once Step 10 exists; until then hrefs are correct).

---

## Step 7 — About and Expertise

**Objective:** Capabilities and approach from Profile.pdf, no invention.

**Scope:**
- Typed portfolio data in `app/data/portfolio.ts` (summary, skills/expertise clusters from resume).
- About section: full-stack focus, interests, engineering approach—web-friendly adaptation of summary + skills.
- Education may appear briefly here or under Journey if it fits one-purpose layout; prefer a short note in About if included.

**Outcome:** About section is accurate and scannable.

**Automated tests:**
- Portfolio data module exports expected name, role, and skill lists.
- About component renders those fields (no email).

**Manual tests:**
- Copy matches resume facts; no fabricated employers/projects.
- Reads well in both themes and on mobile.

---

## Step 8 — Professional Journey (Maersk only)

**Objective:** Career timeline for Maersk roles only.

**Scope:**
- Data entries for: Software Engineer (Dec 2023–Present), Associate Software Engineer (Jul 2022–Dec 2023), SDE Intern (Jan 2022–Jul 2022).
- Present as a clear timeline/list; responsibilities only where grounded in summary (ownership, full-stack delivery, collaboration)—no fake metrics.
- Explicitly exclude TalkingMart, KoiReader, and any non-Maersk roles.

**Outcome:** Journey section complete and factual.

**Automated tests:**
- Journey data contains exactly the three Maersk roles and zero others.
- Component renders roles in reverse-chronological order.

**Manual tests:**
- Dates/titles match Profile.pdf.
- No internship companies outside Maersk appear.

---

## Step 9 — Contact / Connect

**Objective:** Final homepage section with approved professional links only.

**Scope:**
- Links: LinkedIn (`https://www.linkedin.com/in/akshat-trivedi-18b8301a5`), Medium (`https://akshattriv.medium.com`), GitHub (`https://github.com/akshat-triv`).
- No email, no resume download, no newsletter CTA.

**Outcome:** Homepage section stack complete for v1.

**Automated tests:**
- Contact component renders exactly the three URLs; snapshot or href assertions; assert email string absent from rendered HTML.

**Manual tests:**
- Each link opens the correct profile in a new tab (`target` + `rel` as designed).
- Homepage order: Hero → Articles → About → Journey → Contact.

---

## Step 10 — Blog listing page

**Objective:** `/blog` lists published articles reverse-chronologically.

**Scope:**
- [`app/pages/blog/index.vue`](app/pages/blog/index.vue)
- Reuse article presentation components; show title, description, date, tags.
- Meaningful empty state.
- No search/filter in v1.

**Outcome:** Blog index is scannable and draft-safe.

**Automated tests:**
- Lists mocked published posts sorted by date descending; excludes drafts.
- Empty state when no posts.

**Manual tests:**
- Sample posts appear; draft does not.
- SEO title/description sensible for the index.

---

## Step 11 — Article detail page

**Objective:** `/blog/<slug>` renders Markdown with readable typography and TOC for longer posts.

**Scope:**
- [`app/pages/blog/[...slug].vue`](app/pages/blog/[...slug].vue) (or `[slug].vue` if sufficient).
- Metadata: title, description, date, tags; `ContentRenderer`; syntax-highlighted code; overflow-safe pre/tables/images.
- TOC from content headings when enough headings exist.
- Back link to `/blog`; 404 for missing/draft routes in production behavior.
- Article typography in scoped/global article styles.

**Outcome:** Full article reading experience without comments.

**Automated tests:**
- Known slug renders title from fixture; unknown slug triggers 404 error path.
- TOC component builds links from provided heading list.

**Manual tests:**
- Long code block does not cause page-level horizontal scroll.
- TOC jumps to headings; keyboard accessible.
- Direct URL load works in `pnpm preview` after generate (can finalize in Step 12).

---

## Step 12 — SEO, sitemap, robots, RSS

**Objective:** Production discovery and metadata.

**Scope:**
- `useSeoMeta` / `useHead` on home, blog index, articles (canonical base `https://akshattrivedi.dev`).
- Sitemap of public pages + published articles; `robots.txt`.
- Simple RSS of published posts.
- Ensure prerender discovers all article routes (`nuxt generate`).

**Outcome:** Shareable, crawlable static site metadata.

**Automated tests:**
- Helper builds canonical URLs with site origin + path.
- RSS builder includes only non-draft posts and correct links.
- Optional: post-generate file existence checks for `sitemap.xml`, `robots.txt`, `rss.xml` (or chosen paths).

**Manual tests:**
- View page source: title/description/OG tags present.
- Generated output contains all published article HTML files; no draft article.

---

## Step 13 — GitHub Pages deployment workflow

**Objective:** CI installs, validates, generates, and deploys `.output/public`.

**Scope:**
- [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): pnpm via lockfile, lint, typecheck, test, `pnpm generate`, upload Pages artifact, deploy with minimal permissions.
- Document custom domain / Pages settings in README.
- Confirm no secrets in static bundle.

**Outcome:** Push to main (or chosen branch) deploys the site.

**Automated tests:**
- Workflow file validates (actionlint if available) or YAML parse smoke.
- Generate script exits 0 in CI-equivalent local run.

**Manual tests:**
- After first deploy: `https://akshattrivedi.dev` loads; `/blog/<slug>` direct navigation and refresh work; 404 for unknown paths behaves acceptably on Pages.

---

## Step 14 — End-to-end Definition of Done pass

**Objective:** Final verification against AGENTS §13.

**Scope:** Fix only gaps found; no new features.
- Full `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm generate`.
- Accessibility sweep: keyboard, focus, reduced motion, both themes.
- README: setup, dev, publishing Markdown, generate, deploy.

**Outcome:** v1 ready for your final approval.

**Automated tests:** All suites green; generate succeeds.

**Manual tests:** Full homepage walkthrough; blog list + article; theme persistence; mobile; reduced motion; external links; no email/projects/pre-Maersk/newsletter/comments.

---

## Task checklist

- [x] Step 0: Update AGENTS.md + write docs/PLAN.md
- [x] Step 1: Sync repo + foundation tooling
- [x] Step 2: Design tokens + theme
- [x] Step 3: Global layout
- [x] Step 4: Blog collection + sample articles
- [x] Step 5: Hero + Three.js
- [ ] Step 6: Highlighted Articles
- [ ] Step 7: About and Expertise
- [ ] Step 8: Professional Journey (Maersk)
- [ ] Step 9: Contact / Connect
- [ ] Step 10: Blog listing
- [ ] Step 11: Article detail
- [ ] Step 12: SEO + sitemap + robots + RSS
- [ ] Step 13: GitHub Pages workflow
- [ ] Step 14: DoD verification

## Out of scope (do not implement in these steps)

Comments, newsletter, Supabase, Selected Projects, pre-Maersk roles, public email, resume download, blog search/filter, UI frameworks, state libraries.