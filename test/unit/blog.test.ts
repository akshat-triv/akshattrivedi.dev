import { describe, expect, it } from 'vitest'
import {
  ARTICLE_NOT_FOUND,
  BLOG_DRAFTS_SOURCE_EXCLUDE,
  FEATURED_ARTICLES_LIMIT,
  blogArticleSchema,
  ensureArticleFound,
  filterPublishedArticles,
  getBlogCollectionSource,
  selectFeaturedArticles,
  selectPublishedArticles,
} from '../../app/utils/blog'

const sampleArticles = [
  {
    title: 'Draft Notes',
    description: 'Should be excluded',
    date: '2026-12-01',
    featured: true,
    draft: true,
    path: '/blog/drafts/notes-on-edge-caching',
  },
  {
    title: 'Older Published',
    description: 'Published earlier',
    date: '2026-11-01',
    featured: true,
    draft: false,
    path: '/blog/older-published',
  },
  {
    title: 'Newest Featured',
    description: 'Latest featured post',
    date: '2026-11-20',
    featured: true,
    draft: false,
    path: '/blog/newest-featured',
  },
  {
    title: 'Not Featured',
    description: 'Published but not featured',
    date: '2026-11-25',
    featured: false,
    draft: false,
    path: '/blog/not-featured',
  },
]

describe('ensureArticleFound', () => {
  it('returns the article when present', () => {
    const article = sampleArticles[1]

    expect(ensureArticleFound(article)).toBe(article)
  })

  it('triggers the 404 error path for an unknown or missing article', () => {
    for (const missing of [null, undefined] as const) {
      try {
        ensureArticleFound(missing)
        expect.unreachable('expected ensureArticleFound to throw')
      }
      catch (error) {
        expect(error).toMatchObject(ARTICLE_NOT_FOUND)
      }
    }
  })
})

describe('blogArticleSchema', () => {
  it('accepts a complete article frontmatter object', () => {
    const result = blogArticleSchema.safeParse({
      title: 'Building Reliable Vue Applications',
      description: 'Practical techniques for building maintainable Vue applications.',
      date: new Date('2026-12-01'),
      tags: ['Vue', 'TypeScript'],
      featured: true,
      draft: false,
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.tags).toEqual(['Vue', 'TypeScript'])
      expect(result.data.featured).toBe(true)
      expect(result.data.draft).toBe(false)
    }
  })

  it('applies defaults for tags, featured, and draft', () => {
    const result = blogArticleSchema.safeParse({
      title: 'Minimal Article',
      description: 'Only required fields',
      date: new Date('2026-11-18'),
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.tags).toEqual([])
      expect(result.data.featured).toBe(false)
      expect(result.data.draft).toBe(false)
    }
  })

  it('rejects missing required fields', () => {
    const missingTitle = blogArticleSchema.safeParse({
      description: 'Missing title',
      date: new Date('2026-12-01'),
    })
    const missingDescription = blogArticleSchema.safeParse({
      title: 'Missing description',
      date: new Date('2026-12-01'),
    })
    const missingDate = blogArticleSchema.safeParse({
      title: 'Missing date',
      description: 'No publication date',
    })

    expect(missingTitle.success).toBe(false)
    expect(missingDescription.success).toBe(false)
    expect(missingDate.success).toBe(false)
  })
})

describe('blog collection source', () => {
  it('includes draft sources in development', () => {
    expect(getBlogCollectionSource(false)).toEqual({
      include: 'blog/**/*.md',
      prefix: '/blog',
      exclude: [],
    })
  })

  it('excludes draft folder sources in production', () => {
    const source = getBlogCollectionSource(true)

    expect(source.include).toBe('blog/**/*.md')
    expect(source.prefix).toBe('/blog')
    expect(source.exclude).toEqual([BLOG_DRAFTS_SOURCE_EXCLUDE])
    expect(source.exclude[0]).toContain('drafts')
  })
})

describe('blog article selectors', () => {
  it('filters out draft articles', () => {
    const published = filterPublishedArticles(sampleArticles)

    expect(published).toHaveLength(3)
    expect(published.every(article => article.draft === false)).toBe(true)
    expect(published.some(article => article.path?.includes('drafts'))).toBe(false)
  })

  it('returns published articles sorted by date descending', () => {
    const published = selectPublishedArticles(sampleArticles)

    expect(published.map(article => article.title)).toEqual([
      'Not Featured',
      'Newest Featured',
      'Older Published',
    ])
  })

  it('returns featured published articles with date sort and limit', () => {
    const featured = selectFeaturedArticles(sampleArticles, 2)

    expect(featured).toHaveLength(2)
    expect(featured.map(article => article.title)).toEqual([
      'Newest Featured',
      'Older Published',
    ])
    expect(featured.every(article => article.featured === true && article.draft === false)).toBe(true)
  })

  it('uses the default featured limit of three', () => {
    const manyFeatured = Array.from({ length: 5 }, (_, index) => ({
      title: `Featured ${index}`,
      description: 'x',
      date: `2026-11-${String(10 + index).padStart(2, '0')}`,
      featured: true,
      draft: false,
    }))

    expect(selectFeaturedArticles(manyFeatured)).toHaveLength(FEATURED_ARTICLES_LIMIT)
  })
})
