/**
 * Temporary project Pages hosting until akshattrivedi.dev is purchased.
 *
 * When the custom domain is ready, switch to:
 *   SITE_URL = 'https://akshattrivedi.dev'
 *   APP_BASE_URL = '/'
 * then restore `public/CNAME` with `akshattrivedi.dev` and clear any leftover
 * custom-domain setting mismatch in GitHub Pages.
 */
export const SITE_URL = 'https://akshat-triv.github.io/akshattrivedi.dev'
export const APP_BASE_URL = '/akshattrivedi.dev/'

export const SITE_NAME = 'Akshat Trivedi'

export const DEFAULT_SITE_DESCRIPTION
  = 'Software engineer and full-stack developer. Portfolio and technical writing on Vue, Nuxt, and building maintainable software.'

/** Default Open Graph / Twitter card image for link previews. */
export const DEFAULT_OG_IMAGE = '/og-image-v1.png'

export const DEFAULT_OG_IMAGE_ALT
  = 'Akshat Trivedi — Software Engineer and Full Stack Developer based in Bengaluru, India'

export const DEFAULT_OG_IMAGE_WIDTH = 1536
export const DEFAULT_OG_IMAGE_HEIGHT = 1024

export const SITE_LOCALE = 'en_IN'

export const STATIC_PUBLIC_PATHS = ['/', '/blog'] as const

const SOCIAL_SHAREABLE_IMAGE_EXTENSION = /\.(avif|gif|jpe?g|png|webp)$/i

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
 * Whether a public asset path is suitable for Open Graph / Twitter cards.
 * SVG covers render on the site but are unreliable in social previews.
 */
export function isSocialShareableImage(path: string): boolean {
  const withoutQuery = path.trim().split(/[?#]/)[0] ?? ''
  if (!withoutQuery) {
    return false
  }

  const filename = withoutQuery.includes('/')
    ? withoutQuery.slice(withoutQuery.lastIndexOf('/') + 1)
    : withoutQuery

  return SOCIAL_SHAREABLE_IMAGE_EXTENSION.test(filename)
}

export interface ResolvedOgImage {
  url: string
  alt: string
  width?: number
  height?: number
}

/**
 * Resolves the Open Graph image for a page.
 * Falls back to the site default when the path is missing or not shareable (e.g. SVG).
 */
export function resolveOgImage(
  path?: string,
  alt?: string,
  origin: string = SITE_URL,
): ResolvedOgImage {
  const trimmed = path?.trim()
  if (trimmed && isSocialShareableImage(trimmed)) {
    return {
      url: buildAbsoluteAssetUrl(trimmed, origin),
      alt: alt?.trim() || DEFAULT_OG_IMAGE_ALT,
    }
  }

  return {
    url: buildAbsoluteAssetUrl(DEFAULT_OG_IMAGE, origin),
    alt: DEFAULT_OG_IMAGE_ALT,
    width: DEFAULT_OG_IMAGE_WIDTH,
    height: DEFAULT_OG_IMAGE_HEIGHT,
  }
}

/**
 * Prefixes a root-relative public asset path with the app base URL when needed.
 * Leaves absolute and protocol-relative URLs unchanged.
 */
export function resolvePublicAssetSrc(path: string, baseURL: string = APP_BASE_URL): string {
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
