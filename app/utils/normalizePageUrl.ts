import { SITE_URL } from './site'

/**
 * Public page URLs use a trailing slash to match GitHub Pages directory indexes.
 * Content lookup paths keep Nuxt Content's slashless identifiers.
 */

const RESOURCE_PREFIXES = ['/_nuxt/', '/api/', '/images/'] as const

const RESOURCE_EXACT_PATHS = new Set([
  '/favicon.ico',
  '/favicon.svg',
  '/favicon-16x16.png',
  '/favicon-32x32.png',
  '/apple-touch-icon.png',
  '/robots.txt',
  '/sitemap.xml',
  '/rss.xml',
  '/CNAME',
])

const RESOURCE_EXTENSIONS = new Set([
  'js',
  'mjs',
  'cjs',
  'css',
  'map',
  'json',
  'xml',
  'txt',
  'png',
  'jpg',
  'jpeg',
  'gif',
  'webp',
  'avif',
  'svg',
  'ico',
  'pdf',
  'woff',
  'woff2',
  'ttf',
  'eot',
  'webmanifest',
  'wasm',
])

const KNOWN_PAGE_PATHS = new Set([
  '/',
  '/blog',
  '/privacy-policy',
  '/terms-of-use',
  '/auth/callback',
  '/newsletter/unsubscribe',
])

export interface NormalizePageUrlOptions {
  /** Same-origin absolute URLs are rewritten only when this origin is provided. */
  origin?: string
}

interface SplitUrl {
  pathname: string
  search: string
  hash: string
}

/**
 * Normalises a public URL or path.
 * Internal page paths gain a single trailing slash; assets, APIs, external URLs,
 * and non-page schemes are left unchanged.
 */
export function normalizePageUrl(
  input: string,
  options: NormalizePageUrlOptions = {},
): string {
  if (input === '') {
    return ''
  }

  if (input.startsWith('#') || input.startsWith('?')) {
    return input
  }

  if (hasNonPageScheme(input) || input.startsWith('//')) {
    return input
  }

  if (/^https?:\/\//i.test(input)) {
    return normalizeAbsoluteHttpUrl(input, options.origin ?? SITE_URL)
  }

  if (!input.startsWith('/')) {
    return input
  }

  return normalizePathAndSuffix(input)
}

/** Public page path with a trailing slash, preserving query and hash. */
export function toPublicPagePath(path: string): string {
  return normalizePageUrl(path)
}

/**
 * Slashless path used by Nuxt Content lookups, route matching, and stored identifiers.
 * Query strings and hashes are stripped.
 */
export function toContentPath(path: string): string {
  const trimmed = path.trim()
  if (!trimmed) {
    return '/'
  }

  const withoutHash = trimmed.split('#')[0] ?? trimmed
  const pathname = withoutHash.split('?')[0] ?? withoutHash
  if (!pathname || pathname === '/') {
    return '/'
  }

  const withLeadingSlash = pathname.startsWith('/') ? pathname : `/${pathname}`
  const collapsed = collapsePathname(withLeadingSlash)
  return collapsed.replace(/\/+$/, '') || '/'
}

export function isResourcePath(pathname: string): boolean {
  const normalized = collapsePathname(pathname.split('?')[0]?.split('#')[0] ?? pathname)
  if (!normalized || normalized === '/') {
    return false
  }

  if (RESOURCE_EXACT_PATHS.has(normalized.replace(/\/+$/, '') || '/')) {
    return true
  }

  if (RESOURCE_PREFIXES.some(prefix => normalized === prefix.slice(0, -1) || normalized.startsWith(prefix))) {
    return true
  }

  if (normalized === '/_payload.json' || normalized.endsWith('/_payload.json')) {
    return true
  }

  if (isKnownPagePath(normalized)) {
    return false
  }

  return hasResourceExtension(normalized)
}

function normalizeAbsoluteHttpUrl(input: string, origin: string): string {
  let parsed: URL
  let expected: URL
  try {
    parsed = new URL(input)
    expected = new URL(origin)
  }
  catch {
    return input
  }

  if (parsed.origin !== expected.origin) {
    return input
  }

  const schemeSeparator = input.indexOf('://')
  const pathStart = schemeSeparator === -1 ? -1 : input.indexOf('/', schemeSeparator + 3)
  const pathWithSuffix = pathStart === -1 ? '/' : input.slice(pathStart)
  return `${parsed.origin}${normalizePathAndSuffix(pathWithSuffix)}`
}

function normalizePathAndSuffix(pathWithSuffix: string): string {
  const { pathname, search, hash } = splitPathname(pathWithSuffix)
  const collapsed = collapsePathname(pathname || '/')

  if (isResourcePath(collapsed)) {
    return `${collapsed}${search}${hash}`
  }

  return `${appendTrailingSlash(collapsed)}${search}${hash}`
}

function splitPathname(pathWithSuffix: string): SplitUrl {
  const hashIndex = pathWithSuffix.indexOf('#')
  const withoutHash = hashIndex === -1 ? pathWithSuffix : pathWithSuffix.slice(0, hashIndex)
  const hash = hashIndex === -1 ? '' : pathWithSuffix.slice(hashIndex)
  const searchIndex = withoutHash.indexOf('?')
  const pathname = searchIndex === -1 ? withoutHash : withoutHash.slice(0, searchIndex)
  const search = searchIndex === -1 ? '' : withoutHash.slice(searchIndex)

  return {
    pathname,
    search,
    hash,
  }
}

function appendTrailingSlash(pathname: string): string {
  if (!pathname || pathname === '/') {
    return '/'
  }

  return pathname.endsWith('/') ? pathname : `${pathname}/`
}

function collapsePathname(pathname: string): string {
  if (!pathname) {
    return '/'
  }

  const collapsed = pathname.replace(/\/{2,}/g, '/')
  return collapsed.startsWith('/') ? collapsed : `/${collapsed}`
}

function isKnownPagePath(pathname: string): boolean {
  const contentPath = pathname.replace(/\/+$/, '') || '/'
  if (KNOWN_PAGE_PATHS.has(contentPath)) {
    return true
  }

  if (!contentPath.startsWith('/blog/')) {
    return false
  }

  const rest = contentPath.slice('/blog/'.length)
  return rest.length > 0 && rest !== '_payload.json' && !rest.endsWith('/_payload.json')
}

function hasResourceExtension(pathname: string): boolean {
  const lastSegment = pathname.split('/').filter(Boolean).at(-1) ?? ''
  const dotIndex = lastSegment.lastIndexOf('.')
  if (dotIndex <= 0 || dotIndex === lastSegment.length - 1) {
    return false
  }

  return RESOURCE_EXTENSIONS.has(lastSegment.slice(dotIndex + 1).toLowerCase())
}

function hasNonPageScheme(input: string): boolean {
  return /^[a-z][a-z0-9+.-]*:/i.test(input) && !/^https?:\/\//i.test(input)
}
