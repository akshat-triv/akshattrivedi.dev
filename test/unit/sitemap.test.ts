import { describe, expect, it } from 'vitest'
import { buildRobotsTxt, buildSitemapEntries, buildSitemapXml } from '../../app/utils/sitemap'
import { SITE_URL } from '../../app/utils/site'

describe('buildSitemapEntries', () => {
  it('includes static pages and published article paths with absolute loc values', () => {
    const entries = buildSitemapEntries([
      '/blog/building-reliable-vue-applications',
      '/blog/static-sites-with-nuxt-content',
      '/blog/building-reliable-vue-applications',
    ])

    expect(entries.map(entry => entry.loc)).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/blog/`,
      `${SITE_URL}/privacy-policy/`,
      `${SITE_URL}/terms-of-use/`,
      `${SITE_URL}/newsletter/unsubscribe/`,
      `${SITE_URL}/blog/building-reliable-vue-applications/`,
      `${SITE_URL}/blog/static-sites-with-nuxt-content/`,
    ])
  })
})

describe('buildSitemapXml', () => {
  it('serializes sitemap entries', () => {
    const xml = buildSitemapXml([
      { loc: `${SITE_URL}/` },
      {
        loc: `${SITE_URL}/blog/building-reliable-vue-applications/`,
        lastmod: '2026-12-01T00:00:00.000Z',
      },
    ])

    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
    expect(xml).toContain(`<loc>${SITE_URL}/</loc>`)
    expect(xml).toContain(`<loc>${SITE_URL}/blog/building-reliable-vue-applications/</loc>`)
    expect(xml).toContain('<lastmod>2026-12-01T00:00:00.000Z</lastmod>')
  })
})

describe('buildRobotsTxt', () => {
  it('allows all crawlers and points to the sitemap', () => {
    expect(buildRobotsTxt()).toBe([
      'User-agent: *',
      'Allow: /',
      '',
      `Sitemap: ${SITE_URL}/sitemap.xml`,
      '',
    ].join('\n'))
  })
})
