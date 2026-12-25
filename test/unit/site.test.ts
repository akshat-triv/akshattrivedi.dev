import { describe, expect, it } from 'vitest'
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_WIDTH,
  SITE_URL,
  STATIC_PUBLIC_PATHS,
  buildAbsoluteAssetUrl,
  buildCanonicalUrl,
  isSocialShareableImage,
  normalizeSitePath,
  resolveOgImage,
  resolvePublicAssetSrc,
} from '../../app/utils/site'

describe('normalizeSitePath', () => {
  it('normalizes empty and root paths to /', () => {
    expect(normalizeSitePath('')).toBe('/')
    expect(normalizeSitePath('/')).toBe('/')
    expect(normalizeSitePath('   ')).toBe('/')
  })

  it('adds a leading slash and strips trailing slashes', () => {
    expect(normalizeSitePath('blog')).toBe('/blog')
    expect(normalizeSitePath('/blog/')).toBe('/blog')
    expect(normalizeSitePath('/blog/post/')).toBe('/blog/post')
  })
})

describe('buildCanonicalUrl', () => {
  it('builds canonical URLs with the production site origin', () => {
    expect(buildCanonicalUrl('/')).toBe(`${SITE_URL}/`)
    expect(buildCanonicalUrl('/blog')).toBe(`${SITE_URL}/blog/`)
    expect(buildCanonicalUrl('blog/building-reliable-vue-applications')).toBe(
      `${SITE_URL}/blog/building-reliable-vue-applications/`,
    )
  })

  it('accepts an alternate origin', () => {
    expect(buildCanonicalUrl('/blog', 'https://example.test/')).toBe('https://example.test/blog/')
  })

  it('covers the static public paths used by the sitemap', () => {
    expect(STATIC_PUBLIC_PATHS).toEqual([
      '/',
      '/blog',
      '/privacy-policy',
      '/terms-of-use',
      '/newsletter/unsubscribe',
    ])
    for (const path of STATIC_PUBLIC_PATHS) {
      expect(buildCanonicalUrl(path).startsWith(SITE_URL)).toBe(true)
    }
  })
})

describe('buildAbsoluteAssetUrl', () => {
  it('builds absolute URLs for public asset paths', () => {
    expect(buildAbsoluteAssetUrl('/images/blog/cover.svg')).toBe(
      `${SITE_URL}/images/blog/cover.svg`,
    )
    expect(buildAbsoluteAssetUrl('images/blog/cover.svg')).toBe(
      `${SITE_URL}/images/blog/cover.svg`,
    )
  })

  it('leaves absolute http(s) URLs unchanged', () => {
    expect(buildAbsoluteAssetUrl('https://cdn.example.test/cover.jpg')).toBe(
      'https://cdn.example.test/cover.jpg',
    )
  })
})

describe('resolvePublicAssetSrc', () => {
  it('returns root-relative paths unchanged when baseURL is /', () => {
    expect(resolvePublicAssetSrc('/images/blog/cover.svg', '/')).toBe('/images/blog/cover.svg')
  })

  it('leaves root-relative paths unchanged for the default root APP_BASE_URL', () => {
    expect(resolvePublicAssetSrc('/images/blog/cover.svg')).toBe('/images/blog/cover.svg')
  })

  it('prefixes root-relative paths with a non-root baseURL', () => {
    expect(resolvePublicAssetSrc('/images/blog/cover.svg', '/site/')).toBe(
      '/site/images/blog/cover.svg',
    )
  })

  it('does not double-prefix an already base-aware path', () => {
    expect(resolvePublicAssetSrc('/site/images/blog/cover.svg', '/site/')).toBe(
      '/site/images/blog/cover.svg',
    )
  })
})

describe('isSocialShareableImage', () => {
  it('accepts common raster formats used by social previews', () => {
    expect(isSocialShareableImage('/og-image-v1.png')).toBe(true)
    expect(isSocialShareableImage('/images/blog/cover.jpg')).toBe(true)
    expect(isSocialShareableImage('/images/blog/cover.webp?v=1')).toBe(true)
  })

  it('rejects SVG and empty paths', () => {
    expect(isSocialShareableImage('/images/blog/cover.svg')).toBe(false)
    expect(isSocialShareableImage('')).toBe(false)
  })
})

describe('resolveOgImage', () => {
  it('falls back to the default site Open Graph image', () => {
    expect(resolveOgImage()).toEqual({
      url: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
      alt: DEFAULT_OG_IMAGE_ALT,
      width: DEFAULT_OG_IMAGE_WIDTH,
      height: DEFAULT_OG_IMAGE_HEIGHT,
    })
    expect(resolveOgImage('/images/blog/cover.svg')).toEqual({
      url: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
      alt: DEFAULT_OG_IMAGE_ALT,
      width: DEFAULT_OG_IMAGE_WIDTH,
      height: DEFAULT_OG_IMAGE_HEIGHT,
    })
  })

  it('keeps shareable raster images with optional alt text', () => {
    expect(resolveOgImage('/images/blog/cover.png', 'Article cover')).toEqual({
      url: `${SITE_URL}/images/blog/cover.png`,
      alt: 'Article cover',
    })
  })
})
