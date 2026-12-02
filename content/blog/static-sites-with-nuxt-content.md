---
title: 'Static Sites with Nuxt Content'
description: 'Sample article: how Markdown collections, typed schemas, and static generation fit together in Nuxt.'
date: '2026-11-18'
tags:
  - Nuxt
  - Content
featured: false
draft: false
---

# Static Sites with Nuxt Content

> This is a **sample** article for local development and static generation. Replace it with a real post when ready.

Nuxt Content turns Markdown files into typed collections you can query at build time. That model fits a portfolio blog hosted as fully prerendered HTML.

## Collections as the source of truth

Define article metadata once in `content.config.ts`. Keep titles, descriptions, dates, tags, and publishing flags in frontmatter instead of duplicating lists in Vue components.

## Drafts stay out of production

Use a `draft` flag for work in progress. Exclude draft sources from production collections so unpublished notes never enter the generated content payload.

## Generate, then ship

Run `nuxt generate` to prerender public routes, then deploy the static output. Direct article URLs and refreshes work without a Node server.

Replace this sample with production writing when the blog launches.
