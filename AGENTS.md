# AGENTS.md

## 1. Project Overview

Build a professional, content-driven portfolio and technical blog for a Full Stack Developer. The website should showcase professional experience, technical expertise, selected projects, and technical writing in a clean, accessible, and maintainable way.

The homepage is the portfolio, not the blog index. The blog is an integral part of the website, with its own listing and individual article pages.

Prioritize simplicity, readability, performance, and long-term maintainability. This is a personal website, not an enterprise application. Avoid introducing complexity without a concrete requirement.

## 2. Technology Stack

- Nuxt 4 with Vue 3 and TypeScript.
- Nuxt Content (use the latest stable version compatible with Nuxt 4) for Markdown-based content.
- Sass (SCSS) as the CSS preprocessor.
- Three.js (`three`) for lightweight, interactive 3D visuals on the homepage.
- Animate.css (`animate.css`) for purposeful CSS-based UI animations.
- Static Site Generation (SSG) with Nuxt/Nitro.
- GitHub Pages for hosting and GitHub Actions for deployment.
- Supabase for live optional features (chess Edge Function today; Google auth, article claps and comments as a post-v1 feature). Newsletter subscriptions are a post-v1 feature tracked in `docs/newsletter-feature-plan.md` (gitignored); Resend + owner-deployed Edge Function + Actions notifier; continue only when the owner requests a phase, and do not enable production UI or Actions secrets until explicit release approval.
- Package manager: **pnpm** (respect `pnpm-lock.yaml`; do not switch package managers without a reason).
- Production site URL: **https://akshattrivedi.dev** with `app.baseURL: '/'`. Hosting constants live in `app/utils/site.ts` (`SITE_URL`, `APP_BASE_URL`). Keep `public/CNAME` as `akshattrivedi.dev` in sync with GitHub Pages custom domain settings (see README).

Use current stable, compatible dependencies and official APIs. Do not introduce experimental packages, a UI framework, a state management library, or additional dependencies unless they solve a clear problem. Respect the existing package manager and lockfile; do not change them without a reason.

Quality checks for v1: `@nuxt/eslint` (or project ESLint), TypeScript typecheck, and Vitest with `@nuxt/test-utils`. Prefer these over adding unused test frameworks.

## 3. Design and User Experience

The visual language must be professional, elegant, minimal, and content-first. Use strong typography, a restrained color palette, consistent spacing, and a clear visual hierarchy. Prefer thoughtful layouts and subtle details over elaborate effects.

Use Anthony Fu's personal website ([antfu.me](https://antfu.me/)) as a reference for typography, simplicity, content organization, and the overall developer portfolio experience. Take inspiration only. Do not copy its source code, layouts, branding, illustrations, or content. Create a distinct visual identity for this website.

- Design mobile-first; ensure the site works well across mobile, tablet, and desktop.
- Provide both light and dark modes with a visible, accessible theme toggle.
- Respect the system color preference by default, and persist an explicit user preference locally.
- Avoid flashes of an incorrect theme and hydration mismatches.
- Use restrained animations and transitions; respect `prefers-reduced-motion`. Use Animate.css for selected entrance or reveal effects rather than building a custom animation framework. Keep content visible and usable even when animation is disabled.
- Avoid excessive gradients, shadows, visual clutter, decorative cards, and unnecessary emojis.
- Use icons sparingly and consistently. Icon-only controls must have accessible labels.
- Use semantic HTML, visible focus indicators, keyboard-accessible navigation, and WCAG AA contrast targets.

### 3.1 3D Visuals and Motion

Use Three.js to create a memorable, modern visual experience on the homepage. Prefer a tasteful interactive 3D element in the hero section, such as an abstract geometric composition, with subtle motion or pointer interaction. The exact visual concept is open to creative exploration, but it must complement the portfolio rather than distract from its content.

- Keep Three.js scenes lightweight, responsive, and visually consistent with both color modes. Derive scene colors from the semantic theme tokens in `app/assets/scss/colors.scss` rather than hardcoding a separate palette.
- Initialize WebGL and browser-dependent code only on the client. Isolate the scene in a focused component and keep the hero text, navigation, and other meaningful content statically rendered.
- Load Three.js lazily where practical, reserve the visual's layout space, and provide a lightweight static fallback for unsupported WebGL, reduced-motion preferences, or initialization failures.
- Limit rendering resolution and scene complexity, pause rendering when the scene is not visible or the document is hidden, and dispose of geometries, materials, textures, renderers, event listeners, and animation frame callbacks when the component is unmounted.
- Use Animate.css selectively for section entrances, reveal effects, or small UI interactions. Prefer short, consistent durations, avoid excessive delays or repeated animations, and honor reduced-motion preferences. Do not hide essential content pending JavaScript or animation completion.
- Avoid heavy 3D assets, continuous decorative effects across every section, unnecessary animation dependencies, and scroll hijacking. The homepage must remain fast, accessible, and usable on mobile devices.

## 4. Styling and Design Tokens

`app/assets/scss/colors.scss` is the single source of truth for the color palette and semantic theme colors. Define the light and dark color schemes here. Do not hardcode application colors in components or other stylesheets.

- Use CSS custom properties for runtime theme switching. Sass variables and maps may be used to organize and generate them.
- Define semantic tokens for backgrounds, surfaces, text, muted text, borders, links, accents, focus states, and feedback states.
- Apply theme variables at the document level. Components should consume semantic tokens rather than select individual palette values.
- Keep typography, spacing, radii, and other shared design tokens consistent; introduce a separate token file only when useful.
- Use modern Sass `@use` and `@forward` instead of deprecated `@import`.
- Use scoped SCSS for component-specific styling and a global stylesheet for resets, tokens, base typography, and shared defaults.
- Prefer modern CSS capabilities such as Grid, Flexbox, logical properties, `clamp()`, and native custom properties over JavaScript-driven styling.
- Avoid excessive selector nesting, unnecessary mixins, `!important`, and utility-class proliferation. Prefer relative units where appropriate.
- Do not introduce Tailwind CSS or another styling framework without approval.

## 5. Initial Release Scope (v1)

### 5.1 Global Layout

Provide a shared layout with a header, main content area, and footer. The header should include a home/brand link, relevant navigation, and a theme toggle. The footer should provide appropriate contact and professional profile links. Keep navigation simple and usable on small screens.

### 5.2 Homepage — Portfolio

Build the homepage as a composition of focused feature sections, with a consistent visual language. Use the following section order as the starting point. The highlighted articles section must always appear immediately after the hero section, with no intervening feature section.

1. **Introduction / Hero** — name, role, concise professional introduction, relevant links, and a tasteful Three.js visual.
2. **Highlighted Articles** — curated articles queried from the blog collection, with title, description, date, and an article link. Include a link to the full blog listing.
3. **About and Expertise** — full-stack capabilities, areas of interest, and engineering approach.
4. **Professional Journey** — Maersk roles only (SDE Intern → Associate Software Engineer → Software Engineer). Titles and dates from the resume; copy adapted from the professional summary only—no invented metrics. Omit pre-Maersk roles.
5. **Your Move (chess)** — optional gated homepage section (after Journey, before Contact). Disabled by default via `runtimeConfig.public.chessMode`; enable only with an explicit build-time public config (`mock` / `live`). See `docs/Chess-Feature-PLAN.md`.
6. **Contact / Connect** — approved contact surfaces: public mailto (`akshattriv.iit@gmail.com`), LinkedIn, Medium, and GitHub. Do not publish a resume download.

**Selected Projects is out of scope for v1** (existing personal projects are outdated). Do not render a projects section or placeholder. **Approved exception:** Journey → Your Move → Contact is allowed when the chess section is enabled; Selected Projects remains out of scope.

Preserve the hero-to-highlighted-articles sequence. Use the LinkedIn-generated resume in the root `docs/` directory (`Profile.pdf`) as the primary source for personal and professional information (see Section 6). Do not invent experience, projects, metrics, testimonials, identities, or contact details. Use clearly identified **sample** blog articles for v1 development when real posts are not yet available. Omit unavailable links rather than rendering broken or fake destinations.

Do not include the newsletter subscription section in **shipped v1**. Newsletter UI (Contact + blog index) is a **post-v1** feature per `docs/newsletter-feature-plan.md`; continue only owner-requested phases and do not enable production UI until explicit release approval.

### 5.3 Blog Listing

Create a dedicated `/blog` page that lists published articles in reverse chronological order. Display titles, descriptions, publication dates, and tags where relevant. Keep the interface easy to scan and provide meaningful empty states. Add filtering or search only if the content volume justifies it or the owner requests it.

### 5.4 Article Detail Page

Use Nuxt Content to render each Markdown article at a stable URL, such as `/blog/<slug>`.

- Provide a clear article title, description where useful, publication date, and tags.
- Render headings, lists, links, images, tables, blockquotes, inline code, and syntax-highlighted code blocks with readable article typography.
- Provide a table of contents for longer articles where appropriate, using content headings rather than duplicating them manually.
- Handle long code blocks, tables, and images without causing horizontal page overflow.
- Provide navigation back to the blog and a meaningful 404 for missing articles.
- Post-v1: article detail pages may include authenticated claps and comments per `docs/OAuth-Feature-Plan.md`. Do not leave unfinished placeholders; ship engagement UI only when wired to the agreed auth and API contracts.

## 6. Content Management

Store articles as `.md` files under `content/blog/`. Treat Markdown as the source of truth for article content and metadata. Do not duplicate articles or highlighted article lists in Vue components.

Define a typed blog page collection in the root `content.config.ts` using the supported Nuxt Content collection API. Use collection queries (such as `queryCollection` in Content v3) and `ContentRenderer`, or their officially supported equivalents for the installed version. Avoid legacy APIs from incompatible versions.

Define and validate article metadata, including:

- `title`: article title (required).
- `description`: concise summary for previews and SEO (required).
- `date`: publication date in ISO date format (required).
- `updatedAt`: optional last significant update date.
- `tags`: list of relevant topics (default to an empty list).
- `featured`: whether the article appears in the highlighted section (default to `false`).
- `draft`: whether the article is unpublished (default to `false`).
- `image`: required cover image with `src` (public path) and `alt` text. Shown on Highlighted Articles, the blog index, the article page, and Open Graph tags.
- In-article images: use Markdown `![alt](src)`, `::article-figure{...}::` for captioned figures, and `::article-gallery{...}::` for multi-image layouts. Store assets under `public/images/blog/`.

Example:

```yaml
---
title: 'Building Reliable Vue Applications'
description: 'Practical techniques for building maintainable Vue applications.'
date: '2026-12-01'
tags:
 - Vue
 - TypeScript
featured: true
draft: false
image:
  src: '/images/blog/building-reliable-vue-applications-cover.svg'
  alt: 'Abstract cover illustrating connected Vue components'
---
```

Query highlighted articles by `featured` and publication status, sort by publication date descending, and use a small configurable limit (e.g. three). Reuse shared article presentation components where appropriate.

Exclude draft articles from production listings, direct routes, SEO feeds, and generated public content/data payloads. Verify the installed Content version's build behavior; use a production-only collection source exclusion or equivalent if filtering queries alone would still publish draft content. Never store confidential material in a public repository.

### 6.1 Portfolio Information and Resume

A LinkedIn-generated resume is provided in the `docs/` directory at the repository root. Locate and read it before writing portfolio copy or populating personal information. Use it as the primary factual reference for the developer's name, professional summary, work history, education, skills, certifications, and achievements, where available.

- Adapt the resume into concise, web-friendly portfolio content rather than reproducing it verbatim.
- Do not infer missing details, fabricate accomplishments, or publish private contact information without approval. Ask the owner about material gaps or inconsistencies.
- **`docs/Profile.pdf` is a development-only reference.** Do not copy it into `public/`, expose it through Nuxt Content, or add a download link. Prefer keeping it gitignored / untracked in a public repository.
- Approved public contact surfaces: mailto (`akshattriv.iit@gmail.com`), LinkedIn (`https://www.linkedin.com/in/akshat-trivedi-18b8301a5`), Medium (`https://akshattriv.medium.com`), GitHub (`https://github.com/akshat-triv`). Do not publish a resume download.
- Keep approved portfolio information in a simple typed data module (`app/data/`). Do not build a custom CMS for v1.

## 7. Suggested Project Structure

Follow Nuxt 4 conventions. The following structure is a starting point, not a requirement to create empty directories or unnecessary abstractions.

```text
app/
  app.vue
  assets/
    scss/
      colors.scss
      main.scss
  components/
    layout/
    home/
    blog/
  composables/
  data/
  layouts/
    default.vue
  pages/
    index.vue
    blog/
      index.vue
      [...slug].vue
  types/
content/
  blog/
    example-article.md
public/
  images/
docs/
  (LinkedIn-generated resume; use existing filename)
.github/
  workflows/
    deploy.yml
content.config.ts
nuxt.config.ts
AGENTS.md
README.md
```

Create custom Markdown rendering components in `app/components/content/` only if native rendering or global styles are insufficient. Use a separate error page or additional directories only when needed. Keep page components focused on routing and composition, and feature components focused on their own responsibilities.

## 8. Coding Standards

- Use Vue 3 Composition API with `<script setup lang="ts">` and current stable Nuxt 4 conventions.
- Enable strict TypeScript checking. Prefer inferred types where clear and explicit types for public contracts. Avoid `any`, unsafe assertions, and suppressing type errors.
- Use typed props and emits, `computed` for derived state, and `ref`/`reactive` for state as appropriate. Avoid watchers when computed state or direct event handling is sufficient.
- Prefer `useTemplateRef` over DOM queries when accessing template elements, and Nuxt/Vue composables over manual browser APIs where they simplify the solution.
- Use Nuxt's auto-imports and file-based routing as intended. Use `NuxtLink` for internal navigation and `useAsyncData` with stable keys for content queries where appropriate.
- Keep browser-only APIs out of server-side execution; guard access to `window`, `document`, and storage when necessary.
- Keep components and functions cohesive and easy to understand. Extract reusable logic when genuine reuse or complexity warrants it, not in anticipation of hypothetical requirements.
- Prefer native platform features and built-in framework capabilities over third-party libraries.
- Use consistent naming: PascalCase for Vue components, camelCase for variables and functions, and `use`-prefixed composables.
- Do not add unnecessary comments. Comments should explain non-obvious decisions, constraints, or why something is done, not restate the code. Avoid autogenerated boilerplate comments, excessive JSDoc, and emojis in source code, documentation, or UI copy.
- Keep code readable without relying on comments to explain poor naming or unnecessarily complex logic.
- Use the project's established linting and formatting configuration. Do not mix unrelated formatting changes into feature work.

## 9. Static Generation and GitHub Pages

This website must run entirely on static hosting. Use SSR during the generation process to produce fully prerendered HTML (`ssr: true`); do not convert it to a client-only SPA merely because it is hosted on GitHub Pages.

- Use `nuxt generate` (via the project's `generate` script) and deploy `.output/public`.
- Ensure every public page and published Markdown article is prerendered, including articles not linked directly from the homepage. Use route discovery or explicitly register routes during prerendering if needed.
- Do not rely on runtime Nitro server endpoints, server middleware, server-only database queries, or a persistent Node.js server in production.
- Configure the deployment base URL for the production target: `/` for `https://akshattrivedi.dev`.
- Use base-aware links and asset URLs so a non-root `app.baseURL` remains possible if hosting changes.
- Configure GitHub Actions to install locked dependencies, validate the application, generate the static site, and deploy the generated artifact to GitHub Pages. Use minimal workflow permissions and the supported Pages deployment actions.
- Verify direct navigation, browser refreshes on article URLs, missing-route behavior, theme persistence, and content availability in the generated site under the configured base URL.
- Do not commit generated build output unless explicitly required by the deployment strategy. Never expose secrets in static bundles or generated assets.

## 10. SEO, Performance, and Accessibility

- Use `useSeoMeta` and `useHead` as appropriate for page titles, descriptions, canonical URLs, Open Graph metadata, and article metadata.
- Provide meaningful canonical URLs based on the configured production site URL, not development URLs.
- Generate a sitemap of public pages and articles and configure `robots.txt`. Include a simple static RSS feed of published blog posts in v1.
- Ensure important content is present in generated HTML and usable without JavaScript where practical.
- Optimize images, provide meaningful alt text, reserve image dimensions, and lazy-load below-the-fold media where appropriate.
- Minimize client-side JavaScript and avoid unnecessary hydration, layout shifts, large assets, and blocking third-party scripts.
- Use semantic landmarks, a logical heading hierarchy, readable line lengths, accessible controls, and meaningful link text.
- Check keyboard navigation, contrast, and responsive behavior in both color modes.
- Verify that Three.js and Animate.css enhancements do not compromise static HTML, layout stability, interaction responsiveness, or accessibility. Test the homepage with reduced motion, WebGL unavailable, and on a representative mobile device.

## 11. Release status and follow-on features

**v1 is live** on GitHub Pages at https://akshattrivedi.dev (static portfolio, blog, theme system, SEO, and the gated chess feature). New work builds on that baseline; do not regress SSG, themes, accessibility, or chess behavior.

### Post-v1 — Google auth, article claps and comments (in progress)

See `docs/OAuth-Feature-Plan.md` (local/gitignored planning doc). Scope summary:

- Google OAuth via Supabase Auth (provider-extensible foundation; Google only initially).
- Authenticated article claps (one per user) and plain-text comments; articles remain publicly readable without an account.
- Client-side Supabase JS + owner-deployed Deno/Express Edge Function; no Nuxt server runtime for engagement.
- Shared publishable Supabase key with chess; service-role keys stay server-only.
- Keep implementation on a local branch until the owner explicitly releases to production.

### Post-v1 — Newsletter subscriptions (implemented; pending production release)

See `docs/newsletter-feature-plan.md` (local/gitignored). Scope summary:

- Single opt-in email subscribe from Contact and the blog index (UI gated on `NUXT_PUBLIC_NEWSLETTER_API_BASE_URL`); unsubscribe via Nuxt `/newsletter/unsubscribe` (Edge Function POST; legacy GET redirects).
- Owner-deployed Deno/Express Edge Function + Supabase tables; Resend for delivery (`newsletter@mail.akshattrivedi.dev`).
- GitHub Actions `.github/workflows/newsletter-notify.yml` notifies on newly added published Markdown after successful Deploy; no historical backfill.
- Preserve SSG; no Nuxt server secrets; `RESEND_API_KEY` stays Supabase-only; `NEWSLETTER_PUBLISH_SECRET` is Edge Function + Actions only (never `NUXT_PUBLIC_*`).
- Execute only owner-requested phases; do not enable production UI or Actions secrets until explicit Phase 6 / release approval.

### Architecture constraints for dynamic features

Preserve static hosting where practical. Browser-side integration must use only public/publishable credentials and appropriately restrictive Row Level Security policies. Never expose privileged keys or administrative operations in the frontend. Use a trusted backend or Supabase Edge Functions for privileged operations when required. Keep dynamic engagement and newsletter subscribe/unsubscribe independent of the static portfolio and Markdown publishing workflow, except the approved GitHub Actions notify hook that posts new-article payloads to the newsletter Edge Function after Deploy.

## 12. Agent Workflow

1. Read this file, the existing codebase, relevant documentation, and the LinkedIn-generated resume in the root `docs/` directory before making changes that depend on personal or professional information.
2. Use official documentation to verify unfamiliar or version-sensitive APIs. Prefer current stable practices over outdated examples.
3. For substantial work, prepare a concise implementation plan with independently verifiable steps. Ask focused questions when requirements materially conflict or cannot be safely inferred; do not block routine decisions unnecessarily.
4. Implement the smallest complete solution that satisfies the requirement. Preserve working behavior and established conventions.
5. Run relevant lint, type-check, tests, and static generation commands. Inspect generated routes and responsive/theme behavior when applicable.
6. Summarize what changed, checks performed, assumptions, and any remaining issues. Never claim a check passed unless it was actually executed successfully.

Maintain a short README with setup, development, Markdown publishing, generation, and deployment instructions. Update this file when agreed architectural decisions or scope change. Do not silently expand the release scope.

## 13. Definition of Done

### v1 (shipped)

- The homepage presents a polished portfolio (Hero → Highlighted Articles → About → Journey → Contact; optional gated Your Move between Journey and Contact), with highlighted articles immediately following the hero section and no Selected Projects section.
- Portfolio information is grounded in the LinkedIn-generated resume and owner-approved details; Professional Journey lists Maersk roles only.
- The homepage incorporates a tasteful Three.js visual and selective Animate.css animations, with responsive behavior, reduced-motion support, and graceful fallbacks.
- The blog index and article detail routes render published Markdown content correctly.
- Light and dark modes are consistent, accessible, and persisted without avoidable theme flashes.
- The website is responsive, keyboard-accessible, and usable on common modern browsers.
- Public pages have appropriate SEO metadata, and all published article routes are statically generated.
- Linting, type checking, relevant tests, and static generation pass; verify production output rather than relying only on the development server.
- The generated site works on GitHub Pages at https://akshattrivedi.dev.
- Newsletter subscriptions were explicitly out of scope for the original v1 ship (added as post-v1 below).

### Post-v1 auth and engagement (current)

- Google sign-in, header auth controls, contextual auth modal, article claps and comments meet the acceptance gates in `docs/OAuth-Feature-Plan.md`.
- Public articles remain readable without an account; chess behavior remains unchanged.
- Static generation, themes, responsive layout, lint, typecheck and tests continue to pass.
- No secrets in the client bundle; Edge Function source stays owner-deployed and gitignored as specified.
- Do not push this feature to production until the owner explicitly approves release.

### Post-v1 newsletter (pending production release)

- Visitors can subscribe from Contact and the blog index when the newsletter API base URL is configured; UI stays hidden when unset.
- Active subscribers receive one Resend email per newly published article detected after Deploy (no historical backfill).
- Email uses the article-preview template (title as subject, Continue reading CTA, legal links, recipient line, unsubscribe).
- Unsubscribe deactivates without login via the Nuxt confirmation page calling the Edge Function.
- Privacy Policy and Terms of Use describe newsletter collection, Resend delivery, and unsubscribe.
- No privileged secrets in the static site; Edge Function and Actions follow `docs/newsletter-feature-plan.md`.
- Execute only owner-requested phases; do not enable production UI or Actions secrets until explicit release approval.

## 14. Reference Documentation

- Nuxt 4: https://nuxt.com/docs/4.x
- Nuxt Content: https://content.nuxt.com/docs
- Vue: https://vuejs.org/guide/
- Sass: https://sass-lang.com/documentation/
- Three.js: https://threejs.org/docs/
- Animate.css: https://animate.style/
- GitHub Pages: https://docs.github.com/en/pages
- Design inspiration (not a template): https://antfu.me/
