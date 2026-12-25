import { describe, expect, it } from 'vitest'
import { portfolio } from '../../app/data/portfolio'
import { buildBlogPostingJsonLd } from '../../app/utils/jsonLd'
import { DEFAULT_OG_IMAGE, SITE_URL } from '../../app/utils/site'

describe('buildBlogPostingJsonLd', () => {
  it('builds BlogPosting JSON-LD with required fields and absolute URLs', () => {
    const jsonLd = buildBlogPostingJsonLd({
      title: 'Building Reliable Vue Applications',
      description: 'Practical techniques for maintainable Vue apps.',
      path: '/blog/building-reliable-vue-applications',
      date: '2026-12-01',
      imageSrc: '/images/blog/cover.png',
      imageAlt: 'Article cover',
    })

    expect(jsonLd).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      'headline': 'Building Reliable Vue Applications',
      'description': 'Practical techniques for maintainable Vue apps.',
      'datePublished': '2026-12-01T00:00:00.000Z',
      'image': `${SITE_URL}/images/blog/cover.png`,
      'url': `${SITE_URL}/blog/building-reliable-vue-applications/`,
      'mainEntityOfPage': {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/blog/building-reliable-vue-applications/`,
      },
      'author': {
        '@type': 'Person',
        'name': portfolio.name,
      },
    })
    expect(jsonLd).not.toHaveProperty('dateModified')
  })

  it('includes dateModified when updatedAt is set', () => {
    const jsonLd = buildBlogPostingJsonLd({
      title: 'Updated Post',
      description: 'Has a meaningful update.',
      path: '/blog/updated-post',
      date: '2026-01-01',
      updatedAt: '2026-06-15',
      imageSrc: '/images/blog/cover.jpg',
    })

    expect(jsonLd.datePublished).toBe('2026-01-01T00:00:00.000Z')
    expect(jsonLd.dateModified).toBe('2026-06-15T00:00:00.000Z')
  })

  it('falls back to the default OG image for SVG covers', () => {
    const jsonLd = buildBlogPostingJsonLd({
      title: 'SVG Cover Post',
      description: 'Cover is an SVG.',
      path: '/blog/svg-cover-post',
      date: '2026-03-01',
      imageSrc: '/images/blog/cover.svg',
      imageAlt: 'Decorative SVG',
    })

    expect(jsonLd.image).toBe(`${SITE_URL}${DEFAULT_OG_IMAGE}`)
  })

  it('accepts an alternate origin and author name', () => {
    const jsonLd = buildBlogPostingJsonLd({
      title: 'Alternate Origin',
      description: 'Uses overrides.',
      path: '/blog/alternate',
      date: '2026-04-01',
      imageSrc: '/images/blog/cover.webp',
      origin: 'https://example.test/',
      authorName: 'Example Author',
    })

    expect(jsonLd.url).toBe('https://example.test/blog/alternate/')
    expect(jsonLd.image).toBe('https://example.test/images/blog/cover.webp')
    expect(jsonLd.author).toEqual({
      '@type': 'Person',
      'name': 'Example Author',
    })
  })
})
