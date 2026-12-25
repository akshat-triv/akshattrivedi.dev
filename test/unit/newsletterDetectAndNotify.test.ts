import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import {
  articleFromFile,
  buildExcerpt,
  isCandidateBlogPath,
  joinAbsoluteUrl,
  joinArticleUrl,
  parseArgs,
  parseFrontmatter,
  parseScalar,
  postNotify,
  slugFromBlogPath,
  stripMarkdown,
} from '../../scripts/newsletter-detect-and-notify.mjs'

const sampleArticle = resolve(
  process.cwd(),
  'content/blog/10-typescript-practices-that-make-your-codebase-better.md',
)

describe('newsletter-detect-and-notify script', () => {
  it('parses CLI args for dry-run, slug, content-ref, and diff refs', () => {
    expect(parseArgs([
      '--dry-run',
      '--slug',
      'my-post',
      '--base',
      'abc',
      '--head',
      'def',
      '--content-ref',
      'def',
    ])).toEqual({
      dryRun: true,
      slug: 'my-post',
      base: 'abc',
      head: 'def',
      contentRef: 'def',
      files: [],
      siteUrl: null,
      apiBase: null,
      help: false,
    })
  })

  it('rejects unknown CLI arguments', () => {
    expect(() => parseArgs(['--nope'])).toThrow(/Unknown argument/)
  })

  it('identifies top-level blog paths and excludes drafts', () => {
    expect(isCandidateBlogPath('content/blog/my-post.md')).toBe(true)
    expect(isCandidateBlogPath('content/blog/drafts/notes.md')).toBe(false)
    expect(isCandidateBlogPath('content/blog/nested/post.md')).toBe(false)
    expect(isCandidateBlogPath('content/pages/about.md')).toBe(false)
    expect(slugFromBlogPath('content/blog/my-post.md')).toBe('my-post')
  })

  it('parses frontmatter scalars, tags, and nested image fields', () => {
    const source = `---
title: 'Hello'
description: 'Summary'
date: '2026-12-10'
draft: false
tags:
  - Vue
  - TypeScript
image:
  src: '/images/blog/hello-cover.jpg'
  alt: 'Cover alt'
---

First paragraph with a [link](/blog/x).

Second paragraph.
`
    const parsed = parseFrontmatter(source)
    expect(parsed).not.toBeNull()
    expect(parsed?.data.title).toBe('Hello')
    expect(parsed?.data.draft).toBe(false)
    expect(parsed?.data.tags).toEqual(['Vue', 'TypeScript'])
    expect(parsed?.data.image).toEqual({
      src: '/images/blog/hello-cover.jpg',
      alt: 'Cover alt',
    })
    expect(parsed?.body).toContain('First paragraph')
  })

  it('parses quoted and boolean scalars', () => {
    expect(parseScalar('\'quoted\'')).toBe('quoted')
    expect(parseScalar('true')).toBe(true)
    expect(parseScalar('false')).toBe(false)
  })

  it('builds a plain-text excerpt with truncation marker', () => {
    const body = Array.from({ length: 6 }, (_, index) => `Paragraph ${index + 1} with enough words.`).join('\n\n')
    const excerpt = buildExcerpt(body, 80, 2)
    expect(excerpt.startsWith('Paragraph 1')).toBe(true)
    expect(excerpt.endsWith('...')).toBe(true)
    expect(stripMarkdown('[label](https://example.com) and **bold**')).toBe('label and bold')
  })

  it('builds a notify payload from a real published article', () => {
    const article = articleFromFile(
      sampleArticle,
      'https://akshattrivedi.dev',
      'content/blog/10-typescript-practices-that-make-your-codebase-better.md',
    )

    expect(article).not.toBeNull()
    expect(article?.payload).toMatchObject({
      slug: '10-typescript-practices-that-make-your-codebase-better',
      title: '10 TypeScript Practices That Make Your Codebase Better',
      date: '2026-08-22',
      articleUrl: 'https://akshattrivedi.dev/blog/10-typescript-practices-that-make-your-codebase-better/',
      coverImageUrl: 'https://akshattrivedi.dev/images/blog/10-typescript-practices-that-make-your-codebase-better-cover.jpg',
    })
    expect(article?.payload.excerpt.length).toBeGreaterThan(0)
    expect(article?.payload.tags.length).toBeGreaterThan(0)
  })

  it('joins absolute asset and article URLs without double slashes', () => {
    expect(joinAbsoluteUrl('https://akshattrivedi.dev/', '/blog/x')).toBe('https://akshattrivedi.dev/blog/x')
    expect(joinAbsoluteUrl('https://akshattrivedi.dev', 'images/a.jpg')).toBe('https://akshattrivedi.dev/images/a.jpg')
    expect(joinArticleUrl('https://akshattrivedi.dev', '/blog/x')).toBe('https://akshattrivedi.dev/blog/x/')
  })

  it('POSTs notify with publish secret headers and accepts already_sent', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ status: 'already_sent' }),
    })

    const result = await postNotify(
      'https://example.supabase.co/functions/v1/newsletter',
      'test-secret',
      {
        slug: 'x',
        title: 'X',
        description: 'd',
        date: '2026-12-10',
        tags: [],
        coverImageUrl: null,
        coverImageAlt: 'X',
        excerpt: 'e',
        articleUrl: 'https://akshattrivedi.dev/blog/x',
      },
      { fetchImpl },
    )

    expect(result.body).toEqual({ status: 'already_sent' })
    expect(fetchImpl).toHaveBeenCalledOnce()
    const [, init] = fetchImpl.mock.calls[0] as [string, RequestInit]
    expect(init.method).toBe('POST')
    expect(init.headers).toMatchObject({
      'Authorization': 'Bearer test-secret',
      'X-Newsletter-Publish-Secret': 'test-secret',
    })
  })

  it('dry-run notify does not call fetch', async () => {
    const fetchImpl = vi.fn()
    await postNotify('https://example.invalid', 'secret', {
      slug: 'x',
      title: 'X',
      description: '',
      date: '2026-12-10',
      tags: [],
      coverImageUrl: null,
      coverImageAlt: '',
      excerpt: '',
      articleUrl: 'https://akshattrivedi.dev/blog/x',
    }, { dryRun: true, fetchImpl })
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('skips draft: true articles', () => {
    const dir = mkdtempSync(join(tmpdir(), 'newsletter-notify-'))
    const filePath = join(dir, 'draft-post.md')
    writeFileSync(filePath, `---
title: 'Draft'
description: 'Hidden'
date: '2026-12-10'
draft: true
image:
  src: '/images/blog/x.jpg'
  alt: 'x'
---
Body
`, 'utf8')

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(articleFromFile(filePath, 'https://akshattrivedi.dev', 'content/blog/draft-post.md')).toBeNull()
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
    expect(readFileSync(sampleArticle, 'utf8')).toContain('draft: false')
  })
})
