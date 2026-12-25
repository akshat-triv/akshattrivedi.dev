#!/usr/bin/env node
/**
 * Detect newly added published blog Markdown and POST notify payloads
 * to the newsletter Edge Function.
 *
 * Invoked by `.github/workflows/newsletter-notify.yml`. Does not call Resend;
 * the Edge Function owns delivery. Never log NEWSLETTER_PUBLISH_SECRET.
 *
 * Usage:
 *   node scripts/newsletter-detect-and-notify.mjs [options]
 *
 * Options:
 *   --dry-run              Print payloads; do not POST
 *   --slug <slug>          Notify one existing article by slug (filename without .md)
 *   --base <sha>           Diff base (exclusive); with --head, detect added files
 *   --head <sha>           Diff head (inclusive); default HEAD
 *   --file <path>          Explicit Markdown path (repeatable); skips git diff
 *   --content-ref <sha>    Read Markdown via `git show <sha>:path` (do not execute that tree)
 *   --site-url <url>       Site origin (default NEWSLETTER_SITE_URL or https://akshattrivedi.dev)
 *   --api-base <url>       Edge Function base (default NUXT_PUBLIC_NEWSLETTER_API_BASE_URL)
 *   --help                 Show help
 *
 * Env:
 *   NUXT_PUBLIC_NEWSLETTER_API_BASE_URL  Required unless --dry-run
 *   NEWSLETTER_PUBLISH_SECRET            Required unless --dry-run
 *   NEWSLETTER_SITE_URL                  Optional (default https://akshattrivedi.dev)
 *
 * Security note: the GitHub Actions workflow checks out the trusted default branch and runs
 * this script from that tree. Article bodies are read via --content-ref / git show so
 * workflow_run never executes code from an untrusted head_sha checkout.
 */

import { execFileSync } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'
import { basename, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import process from 'node:process'

const DEFAULT_SITE_URL = 'https://akshattrivedi.dev'
const BLOG_ROOT = 'content/blog'
const DRAFTS_SEGMENT = `${BLOG_ROOT}/drafts/`
const EXCERPT_MAX_CHARS = 600
const EXCERPT_MAX_PARAGRAPHS = 4

/**
 * @typedef {object} NotifyPayload
 * @property {string} slug
 * @property {string} title
 * @property {string} description
 * @property {string} date
 * @property {string[]} tags
 * @property {string | null} coverImageUrl
 * @property {string} coverImageAlt
 * @property {string} excerpt
 * @property {string} articleUrl
 */

/**
 * @typedef {object} ParsedArticle
 * @property {NotifyPayload} payload
 * @property {string} relativePath
 */

export function parseArgs(argv) {
  const options = {
    dryRun: false,
    slug: null,
    base: null,
    head: null,
    contentRef: null,
    files: [],
    siteUrl: null,
    apiBase: null,
    help: false,
  }

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--dry-run') {
      options.dryRun = true
      continue
    }
    if (arg === '--help' || arg === '-h') {
      options.help = true
      continue
    }
    if (
      arg === '--slug'
      || arg === '--base'
      || arg === '--head'
      || arg === '--content-ref'
      || arg === '--file'
      || arg === '--site-url'
      || arg === '--api-base'
    ) {
      const value = argv[i + 1]
      if (!value || value.startsWith('--')) {
        throw new Error(`Missing value for ${arg}`)
      }
      i += 1
      if (arg === '--slug') options.slug = value
      if (arg === '--base') options.base = value
      if (arg === '--head') options.head = value
      if (arg === '--content-ref') options.contentRef = value
      if (arg === '--file') options.files.push(value)
      if (arg === '--site-url') options.siteUrl = value
      if (arg === '--api-base') options.apiBase = value
      continue
    }
    throw new Error(`Unknown argument: ${arg}`)
  }

  return options
}

export function printHelp() {
  console.log(`Detect added published blog posts and POST /api/notify.

Options:
  --dry-run              Print payloads; do not POST
  --slug <slug>          Notify content/blog/<slug>.md
  --base <sha>           Git diff base (exclusive)
  --head <sha>           Git diff head (inclusive; default HEAD)
  --file <path>          Explicit Markdown path (repeatable)
  --content-ref <sha>    Read Markdown via git show (trusted script tree)
  --site-url <url>       Absolute site origin
  --api-base <url>       Newsletter Edge Function base URL
  --help                 Show this help

Env:
  NUXT_PUBLIC_NEWSLETTER_API_BASE_URL, NEWSLETTER_PUBLISH_SECRET (required unless --dry-run)
  NEWSLETTER_SITE_URL (optional)
`)
}

export function normalizeSiteUrl(url) {
  const trimmed = String(url || '').trim().replace(/\/+$/, '')
  if (!trimmed) {
    return DEFAULT_SITE_URL
  }
  return trimmed
}

export function joinAbsoluteUrl(origin, path) {
  const base = normalizeSiteUrl(origin)
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${base}${normalizedPath}`
}

/** Public article URLs use a trailing slash to match GitHub Pages destinations. */
export function joinArticleUrl(origin, path) {
  const absolute = joinAbsoluteUrl(origin, path)
  if (absolute.endsWith('/')) {
    return absolute
  }
  return `${absolute}/`
}

/**
 * Minimal YAML frontmatter parser for blog article fields used by notify.
 * @param {string} source
 * @returns {{ data: Record<string, unknown>, body: string } | null}
 */
export function parseFrontmatter(source) {
  const normalized = source.replace(/^\uFEFF/, '')
  if (!normalized.startsWith('---')) {
    return null
  }

  const end = normalized.indexOf('\n---', 3)
  if (end === -1) {
    return null
  }

  let bodyStart = end + 4
  if (normalized[bodyStart] === '\n') {
    bodyStart += 1
  }

  const rawMatter = normalized.slice(4, end).replace(/^\n/, '')
  const body = normalized.slice(bodyStart)
  const data = parseSimpleYaml(rawMatter)
  return { data, body }
}

/**
 * Enough YAML for this repo's blog frontmatter (scalars, lists, one-level maps).
 * @param {string} yaml
 * @returns {Record<string, unknown>}
 */
export function parseSimpleYaml(yaml) {
  /** @type {Record<string, unknown>} */
  const result = {}
  const lines = yaml.split(/\r?\n/)
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim() || line.trim().startsWith('#')) {
      i += 1
      continue
    }

    const keyMatch = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(line)
    if (!keyMatch) {
      i += 1
      continue
    }

    const key = keyMatch[1]
    const rest = keyMatch[2]
    if (rest === '' || rest === '|' || rest === '>') {
      const nested = parseIndentedBlock(lines, i + 1)
      result[key] = nested.value
      i = nested.nextIndex
      continue
    }

    result[key] = parseScalar(rest)
    i += 1
  }

  return result
}

/**
 * @param {string[]} lines
 * @param {number} start
 */
function parseIndentedBlock(lines, start) {
  if (start >= lines.length) {
    return { value: {}, nextIndex: start }
  }

  const first = lines[start]
  if (/^\s*-\s+/.test(first)) {
    /** @type {unknown[]} */
    const list = []
    let i = start
    while (i < lines.length) {
      const line = lines[i]
      if (!/^\s*-\s+/.test(line)) {
        break
      }
      const item = line.replace(/^\s*-\s+/, '')
      list.push(parseScalar(item))
      i += 1
    }
    return { value: list, nextIndex: i }
  }

  if (/^\s+[A-Za-z0-9_]+:\s*/.test(first)) {
    /** @type {Record<string, unknown>} */
    const map = {}
    let i = start
    while (i < lines.length) {
      const line = lines[i]
      const match = /^\s+([A-Za-z0-9_]+):\s*(.*)$/.exec(line)
      if (!match) {
        break
      }
      map[match[1]] = parseScalar(match[2])
      i += 1
    }
    return { value: map, nextIndex: i }
  }

  return { value: {}, nextIndex: start }
}

/**
 * @param {string} raw
 * @returns {unknown}
 */
export function parseScalar(raw) {
  const trimmed = raw.trim()
  if (trimmed === '') {
    return ''
  }
  if (trimmed === 'true') {
    return true
  }
  if (trimmed === 'false') {
    return false
  }
  if (trimmed === 'null' || trimmed === '~') {
    return null
  }
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"'))
    || (trimmed.startsWith('\'') && trimmed.endsWith('\''))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

/**
 * @param {string} body
 * @param {number} [maxChars]
 * @param {number} [maxParagraphs]
 */
export function buildExcerpt(body, maxChars = EXCERPT_MAX_CHARS, maxParagraphs = EXCERPT_MAX_PARAGRAPHS) {
  const withoutFences = body.replace(/```[\s\S]*?```/g, '\n')
  const allParagraphs = withoutFences
    .split(/\n\s*\n/)
    .map(block => stripMarkdown(block))
    .map(text => text.replace(/\s+/g, ' ').trim())
    .filter(text => text.length > 0)

  const paragraphs = allParagraphs.slice(0, maxParagraphs)
  if (paragraphs.length === 0) {
    return ''
  }

  let excerpt = paragraphs.join('\n\n')
  let truncated = allParagraphs.length > paragraphs.length

  if (excerpt.length > maxChars) {
    const sliced = excerpt.slice(0, maxChars)
    const boundary = Math.max(sliced.lastIndexOf(' '), sliced.lastIndexOf('\n'))
    excerpt = (boundary > maxChars * 0.6 ? sliced.slice(0, boundary) : sliced).trimEnd()
    truncated = true
  }

  if (truncated) {
    excerpt = `${excerpt.trimEnd()}...`
  }

  return excerpt
}

/**
 * @param {string} text
 */
export function stripMarkdown(text) {
  return text
    .replace(/!\[[^\]]*]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/::[a-zA-Z0-9_-]+(\{[^}]*\})?::/g, '')
    .replace(/::[a-zA-Z0-9_-]+(\{[^}]*\})?[\s\S]*?::/g, '')
}

/**
 * @param {string} relativePath posix-style from repo root
 */
export function isCandidateBlogPath(relativePath) {
  const normalized = relativePath.replace(/\\/g, '/')
  if (!normalized.startsWith(`${BLOG_ROOT}/`) || !normalized.endsWith('.md')) {
    return false
  }
  if (normalized.startsWith(DRAFTS_SEGMENT)) {
    return false
  }
  // Only top-level blog posts (not nested unexpected dirs besides drafts).
  const rest = normalized.slice(BLOG_ROOT.length + 1)
  return !rest.includes('/')
}

/**
 * @param {string} relativePath
 */
export function slugFromBlogPath(relativePath) {
  return basename(relativePath.replace(/\\/g, '/'), '.md')
}

/**
 * @param {string} source
 * @param {string} siteUrl
 * @param {string} relativePath
 * @returns {ParsedArticle | null}
 */
export function articleFromSource(source, siteUrl, relativePath) {
  const parsed = parseFrontmatter(source)
  if (!parsed) {
    console.warn(`Skipping ${relativePath}: missing frontmatter`)
    return null
  }

  const { data, body } = parsed
  if (data.draft === true) {
    console.warn(`Skipping ${relativePath}: draft: true`)
    return null
  }

  const title = asNonEmptyString(data.title)
  const description = asNonEmptyString(data.description)
  const date = normalizeDate(data.date)
  const image = data.image && typeof data.image === 'object'
    ? /** @type {Record<string, unknown>} */ (data.image)
    : null
  const imageSrc = image ? asNonEmptyString(image.src) : null
  const imageAlt = image ? asNonEmptyString(image.alt) : null

  if (!title || !description || !date || !imageSrc || !imageAlt) {
    console.warn(`Skipping ${relativePath}: missing required frontmatter fields`)
    return null
  }

  const rel = relativePath.replace(/\\/g, '/')
  const slug = slugFromBlogPath(rel)
  const tags = Array.isArray(data.tags)
    ? data.tags.map(tag => String(tag).trim()).filter(Boolean)
    : []

  /** @type {NotifyPayload} */
  const payload = {
    slug,
    title,
    description,
    date,
    tags,
    coverImageUrl: joinAbsoluteUrl(siteUrl, imageSrc),
    coverImageAlt: imageAlt,
    excerpt: buildExcerpt(body),
    articleUrl: joinArticleUrl(siteUrl, `/blog/${slug}`),
  }

  return { payload, relativePath: rel }
}

/**
 * @param {string} absolutePath
 * @param {string} siteUrl
 * @param {string} [relativePath]
 * @returns {ParsedArticle | null}
 */
export function articleFromFile(absolutePath, siteUrl, relativePath) {
  if (!existsSync(absolutePath)) {
    throw new Error(`Article file not found: ${absolutePath}`)
  }

  const source = readFileSync(absolutePath, 'utf8')
  const rel = (relativePath || basename(absolutePath)).replace(/\\/g, '/')
  return articleFromSource(source, siteUrl, rel)
}

/**
 * Read a blob at ref:path without checking out that tree for execution.
 * @param {string} repoRoot
 * @param {string} contentRef
 * @param {string} relativePath
 */
export function readGitBlob(repoRoot, contentRef, relativePath) {
  const normalized = relativePath.replace(/\\/g, '/')
  if (normalized.includes('..') || normalized.startsWith('/')) {
    throw new Error(`Refusing unsafe git path: ${relativePath}`)
  }
  return execFileSync('git', ['show', `${contentRef}:${normalized}`], {
    cwd: repoRoot,
    encoding: 'utf8',
    maxBuffer: 2 * 1024 * 1024,
  })
}

/**
 * @param {unknown} value
 * @returns {string | null}
 */
function asNonEmptyString(value) {
  if (typeof value !== 'string') {
    return null
  }
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

/**
 * @param {unknown} value
 * @returns {string | null}
 */
function normalizeDate(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10)
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) {
      return null
    }
    // Prefer YYYY-MM-DD when present.
    const day = /^(\d{4}-\d{2}-\d{2})/.exec(trimmed)
    return day ? day[1] : trimmed
  }
  return null
}

/**
 * @param {string} repoRoot
 * @param {string | null} base
 * @param {string | null} head
 * @returns {string[]} relative posix paths
 */
export function listAddedBlogMarkdown(repoRoot, base, head) {
  if (!base) {
    throw new Error('Git diff requires --base (or provide --slug / --file)')
  }

  const headRef = head || 'HEAD'
  const output = execFileSync(
    'git',
    ['diff', '--diff-filter=A', '--name-only', base, headRef, '--', BLOG_ROOT],
    {
      cwd: repoRoot,
      encoding: 'utf8',
    },
  )

  return output
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
    .filter(isCandidateBlogPath)
}

/**
 * @param {string} text
 * @returns {unknown}
 */
function parseJsonBody(text) {
  if (!text) {
    return null
  }
  try {
    return JSON.parse(text)
  }
  catch {
    return { raw: text }
  }
}

/**
 * @param {ReturnType<typeof parseArgs>} options
 * @param {string} repoRoot
 * @returns {string[]}
 */
function resolveRelativePaths(options, repoRoot) {
  if (options.slug) {
    return [`${BLOG_ROOT}/${options.slug}.md`]
  }
  if (options.files.length > 0) {
    return options.files.map((file) => {
      const abs = resolve(repoRoot, file)
      return relative(repoRoot, abs).split(sep).join('/')
    })
  }
  return listAddedBlogMarkdown(repoRoot, options.base, options.head)
}

/**
 * @param {string} apiBase
 * @param {string} secret
 * @param {NotifyPayload} payload
 * @param {{ dryRun?: boolean, fetchImpl?: typeof fetch }} [options]
 */
export async function postNotify(apiBase, secret, payload, options = {}) {
  const dryRun = options.dryRun === true
  const fetchImpl = options.fetchImpl || fetch
  const base = apiBase.replace(/\/+$/, '')
  const url = `${base}/api/notify`

  if (dryRun) {
    console.log(`[dry-run] POST ${url}`)
    console.log(JSON.stringify(payload, null, 2))
    return { ok: true, status: 0, body: { status: 'dry_run' } }
  }

  const response = await fetchImpl(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${secret}`,
      'X-Newsletter-Publish-Secret': secret,
    },
    body: JSON.stringify(payload),
  })

  const text = await response.text()
  const body = parseJsonBody(text)

  if (!response.ok) {
    const code = body && typeof body === 'object' && 'code' in body ? body.code : null
    throw new Error(
      `Notify failed for slug "${payload.slug}": HTTP ${response.status}${code ? ` (${code})` : ''}`,
    )
  }

  const status = body && typeof body === 'object' && 'status' in body ? body.status : null
  if (status === 'already_sent') {
    console.log(`Already sent for slug "${payload.slug}" — treating as success.`)
  }
  else {
    console.log(`Notify succeeded for slug "${payload.slug}" (status: ${status ?? 'ok'}).`)
  }

  return { ok: true, status: response.status, body }
}

/**
 * @param {ReturnType<typeof parseArgs>} options
 * @param {NodeJS.ProcessEnv} [env]
 * @param {string} [repoRoot]
 */
export async function run(options, env = process.env, repoRoot = process.cwd()) {
  if (options.help) {
    printHelp()
    return { exitCode: 0, notified: [] }
  }

  const siteUrl = normalizeSiteUrl(options.siteUrl || env.NEWSLETTER_SITE_URL || DEFAULT_SITE_URL)
  const apiBase = (
    options.apiBase
    || env.NUXT_PUBLIC_NEWSLETTER_API_BASE_URL
    || ''
  ).trim()
  const secret = (env.NEWSLETTER_PUBLISH_SECRET || '').trim()
  const dryRun = options.dryRun

  if (!dryRun && (!apiBase || !secret)) {
    throw new Error(
      'NUXT_PUBLIC_NEWSLETTER_API_BASE_URL and NEWSLETTER_PUBLISH_SECRET are required unless --dry-run is set.',
    )
  }

  /** @type {string[]} */
  const relativePaths = resolveRelativePaths(options, repoRoot)

  const candidates = relativePaths.filter(isCandidateBlogPath)
  if (candidates.length === 0) {
    console.log('No newly added published blog Markdown to notify.')
    return { exitCode: 0, notified: [] }
  }

  const contentRef = options.contentRef || options.head || null

  /** @type {ParsedArticle[]} */
  const articles = []
  for (const rel of candidates) {
    let article = null
    if (contentRef) {
      try {
        const source = readGitBlob(repoRoot, contentRef, rel)
        article = articleFromSource(source, siteUrl, rel)
      }
      catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        console.warn(`Skipping ${rel}: unable to read ${contentRef}:${rel} (${message})`)
      }
    }
    else {
      article = articleFromFile(resolve(repoRoot, rel), siteUrl, rel)
    }
    if (article) {
      articles.push(article)
    }
  }

  if (articles.length === 0) {
    console.log('No notify payloads after filtering drafts / invalid frontmatter.')
    return { exitCode: 0, notified: [] }
  }

  /** @type {string[]} */
  const notified = []
  const notifyBase = apiBase || '(NUXT_PUBLIC_NEWSLETTER_API_BASE_URL unset)'
  for (const article of articles) {
    await postNotify(notifyBase, secret || 'dry-run', article.payload, {
      dryRun,
    })
    notified.push(article.payload.slug)
  }

  return { exitCode: 0, notified }
}

function isExecutedDirectly() {
  const entry = process.argv[1]
  if (!entry) {
    return false
  }
  try {
    return resolve(entry) === fileURLToPath(import.meta.url)
  }
  catch {
    return false
  }
}

async function main() {
  try {
    const options = parseArgs(process.argv.slice(2))
    const result = await run(options)
    process.exitCode = result.exitCode
  }
  catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(message)
    process.exitCode = 1
  }
}

if (isExecutedDirectly()) {
  await main()
}
