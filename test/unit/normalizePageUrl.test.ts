import { describe, expect, it } from 'vitest'
import {
  isResourcePath,
  normalizePageUrl,
  toContentPath,
  toPublicPagePath,
} from '../../app/utils/normalizePageUrl'
import { SITE_URL } from '../../app/utils/site'

describe('normalizePageUrl', () => {
  it.each([
    ['/', '/'],
    ['/blog', '/blog/'],
    ['/blog/', '/blog/'],
    ['/blog/my-article', '/blog/my-article/'],
    ['/blog/my-article/', '/blog/my-article/'],
    ['/privacy-policy', '/privacy-policy/'],
    ['/terms-of-use', '/terms-of-use/'],
    ['/blog?page=2', '/blog/?page=2'],
    ['/blog/?page=2', '/blog/?page=2'],
    ['/blog/article#section', '/blog/article/#section'],
    ['/blog/article?ref=linkedin#intro', '/blog/article/?ref=linkedin#intro'],
    ['/#chess', '/#chess'],
    ['#chess', '#chess'],
    ['?page=2', '?page=2'],
    ['/images/banner.webp', '/images/banner.webp'],
    ['/images/avatar.png?v=2', '/images/avatar.png?v=2'],
    ['/resume.pdf', '/resume.pdf'],
    ['/favicon.ico', '/favicon.ico'],
    ['/sitemap.xml', '/sitemap.xml'],
    ['/robots.txt', '/robots.txt'],
    ['/api/articles', '/api/articles'],
    ['/_nuxt/example.js', '/_nuxt/example.js'],
    [`${SITE_URL}/blog`, `${SITE_URL}/blog/`],
    ['https://github.com/akshat-triv', 'https://github.com/akshat-triv'],
    ['https://example.com/article', 'https://example.com/article'],
    ['mailto:hello@example.com', 'mailto:hello@example.com'],
    ['tel:+911234567890', 'tel:+911234567890'],
  ] as const)('normalizes %s to %s', (input, expected) => {
    expect(normalizePageUrl(input)).toBe(expected)
  })

  it('is idempotent and collapses duplicate trailing slashes', () => {
    expect(normalizePageUrl('/blog//')).toBe('/blog/')
    expect(normalizePageUrl(normalizePageUrl('/blog/my-article'))).toBe('/blog/my-article/')
    expect(normalizePageUrl('/blog/my-article///')).toBe('/blog/my-article/')
  })

  it('preserves query strings that contain URLs and encoded characters', () => {
    expect(normalizePageUrl('/blog/foo?next=https://x.com/a')).toBe('/blog/foo/?next=https://x.com/a')
    expect(normalizePageUrl('/blog/caf%C3%A9')).toBe('/blog/caf%C3%A9/')
  })

  it('preserves empty strings, protocol-relative URLs, and Nuxt payloads', () => {
    expect(normalizePageUrl('')).toBe('')
    expect(normalizePageUrl('//cdn.example.com/asset')).toBe('//cdn.example.com/asset')
    expect(normalizePageUrl('/_payload.json')).toBe('/_payload.json')
    expect(normalizePageUrl('/blog/_payload.json')).toBe('/blog/_payload.json')
    expect(normalizePageUrl('/rss.xml')).toBe('/rss.xml')
  })

  it('treats dotted article slugs as pages rather than files', () => {
    expect(normalizePageUrl('/blog/node.js')).toBe('/blog/node.js/')
    expect(toPublicPagePath('/blog/article.with.dots')).toBe('/blog/article.with.dots/')
  })

  it('normalizes same-origin absolute URLs and leaves hash-only links unchanged', () => {
    expect(normalizePageUrl(`${SITE_URL}/privacy-policy#advertising`)).toBe(
      `${SITE_URL}/privacy-policy/#advertising`,
    )
    expect(normalizePageUrl(`${SITE_URL}/images/banner.webp`)).toBe(`${SITE_URL}/images/banner.webp`)
    expect(isResourcePath('/images/banner.webp')).toBe(true)
    expect(isResourcePath('/blog/my-article')).toBe(false)
  })
})

describe('toContentPath', () => {
  it('strips trailing slashes, query strings, and hashes for content lookup', () => {
    expect(toContentPath('/')).toBe('/')
    expect(toContentPath('/blog/')).toBe('/blog')
    expect(toContentPath('/blog/my-article/')).toBe('/blog/my-article')
    expect(toContentPath('/blog/my-article/?ref=linkedin#intro')).toBe('/blog/my-article')
  })
})
