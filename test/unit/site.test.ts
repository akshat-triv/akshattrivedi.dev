import { describe, expect, it } from 'vitest'
import {
  SITE_URL,
  STATIC_PUBLIC_PATHS,
  buildCanonicalUrl,
  normalizeSitePath,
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
    expect(buildCanonicalUrl('/blog')).toBe(`${SITE_URL}/blog`)
    expect(buildCanonicalUrl('blog/building-reliable-vue-applications')).toBe(
      `${SITE_URL}/blog/building-reliable-vue-applications`,
    )
  })

  it('accepts an alternate origin', () => {
    expect(buildCanonicalUrl('/blog', 'https://example.test/')).toBe('https://example.test/blog')
  })

  it('covers the static public paths used by the sitemap', () => {
    expect(STATIC_PUBLIC_PATHS).toEqual(['/', '/blog'])
    for (const path of STATIC_PUBLIC_PATHS) {
      expect(buildCanonicalUrl(path).startsWith(SITE_URL)).toBe(true)
    }
  })
})
