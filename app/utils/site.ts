/** Production origin used for canonical URLs, sitemap, robots, and RSS. */
export const SITE_URL = 'https://akshattrivedi.dev'

export const SITE_NAME = 'Akshat Trivedi'

export const DEFAULT_SITE_DESCRIPTION
  = 'Software engineer and full-stack developer. Portfolio and technical writing on Vue, Nuxt, and building maintainable software.'

export const STATIC_PUBLIC_PATHS = ['/', '/blog'] as const

/**
 * Builds an absolute canonical URL from the site origin and a path.
 * Ensures a single leading slash and no trailing slash (except root).
 */
export function buildCanonicalUrl(path: string, origin: string = SITE_URL): string {
  const normalizedOrigin = origin.replace(/\/+$/, '')
  const normalizedPath = normalizeSitePath(path)

  if (normalizedPath === '/') {
    return `${normalizedOrigin}/`
  }

  return `${normalizedOrigin}${normalizedPath}`
}

export function normalizeSitePath(path: string): string {
  const trimmed = path.trim()
  if (!trimmed || trimmed === '/') {
    return '/'
  }

  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return withLeadingSlash.replace(/\/+$/, '') || '/'
}

export function joinSiteUrl(path: string, origin: string = SITE_URL): string {
  return buildCanonicalUrl(path, origin)
}

/**
 * Builds an absolute URL for a public asset path (e.g. Open Graph images).
 * Absolute http(s) URLs are returned unchanged.
 */
export function buildAbsoluteAssetUrl(path: string, origin: string = SITE_URL): string {
  const trimmed = path.trim()
  if (!trimmed) {
    return origin.replace(/\/+$/, '')
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }

  const normalizedOrigin = origin.replace(/\/+$/, '')
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${normalizedOrigin}${normalizedPath}`
}

/**
 * Prefixes a root-relative public asset path with the app base URL when needed.
 * Leaves absolute and protocol-relative URLs unchanged.
 */
export function resolvePublicAssetSrc(path: string, baseURL: string = '/'): string {
  const trimmed = path.trim()
  if (!trimmed || !trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return trimmed
  }

  const normalizedBase = normalizeSitePath(baseURL)
  if (normalizedBase === '/') {
    return trimmed
  }

  if (trimmed === normalizedBase || trimmed.startsWith(`${normalizedBase}/`)) {
    return trimmed
  }

  return `${normalizedBase}${trimmed}`
}
