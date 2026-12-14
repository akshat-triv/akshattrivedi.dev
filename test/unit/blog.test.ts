import { describe, expect, it } from 'vitest'
import {
  ARTICLE_NOT_FOUND,
  BLOG_DRAFTS_SOURCE_EXCLUDE,
  FEATURED_ARTICLES_LIMIT,
  RELATED_ARTICLES_LIMIT,
  blogArticleSchema,
  ensureArticleFound,
  filterPublishedArticles,
  getBlogCollectionSource,
  selectFeaturedArticles,
  selectPublishedArticles,
  selectRelatedArticles,
  splitLeadAndGridArticles,
} from '../../app/utils/blog'

const cover = {
  src: '/images/blog/sample-cover.svg',
  alt: 'Sample article cover',
}

const sampleArticles = [
  {
    title: 'Draft Notes',
    description: 'Should be excluded',
    date: '2026-12-01',
    featured: true,
    draft: true,
    path: '/blog/drafts/notes-on-edge-caching',
    image: cover,
  },
  {
    title: 'Older Published',
    description: 'Published earlier',
    date: '2026-11-01',
    featured: true,
    draft: false,
    path: '/blog/older-published',
    image: cover,
  },
  {
    title: 'Newest Featured',
    description: 'Latest featured post',
    date: '2026-11-20',
    featured: true,
    draft: false,
    path: '/blog/newest-featured',
    image: cover,
  },
  {
    title: 'Not Featured',
    description: 'Published but not featured',
    date: '2026-11-25',
    featured: false,
    draft: false,
    path: '/blog/not-featured',
    image: cover,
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
      image: {
        src: '/images/blog/building-reliable-vue-applications-cover.svg',
        alt: 'Abstract cover illustrating connected Vue components',
      },
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.tags).toEqual(['Vue', 'TypeScript'])
      expect(result.data.featured).toBe(true)
      expect(result.data.draft).toBe(false)
      expect(result.data.image.src).toContain('building-reliable-vue-applications-cover')
    }
  })

  it('applies defaults for tags, featured, draft, and adsEnabled', () => {
    const result = blogArticleSchema.safeParse({
      title: 'Minimal Article',
      description: 'Only required fields',
      date: new Date('2026-11-18'),
      image: cover,
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.tags).toEqual([])
      expect(result.data.featured).toBe(false)
      expect(result.data.draft).toBe(false)
      expect(result.data.adsEnabled).toBe(true)
    }
  })

  it('accepts an explicit adsEnabled opt-out', () => {
    const result = blogArticleSchema.safeParse({
      title: 'No Ads Article',
      description: 'Opt out of the sidebar ad',
      date: new Date('2026-11-18'),
      adsEnabled: false,
      image: cover,
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.adsEnabled).toBe(false)
    }
  })

  it('rejects missing required fields', () => {
    const missingTitle = blogArticleSchema.safeParse({
      description: 'Missing title',
      date: new Date('2026-12-01'),
      image: cover,
    })
    const missingDescription = blogArticleSchema.safeParse({
      title: 'Missing description',
      date: new Date('2026-12-01'),
      image: cover,
    })
    const missingDate = blogArticleSchema.safeParse({
      title: 'Missing date',
      description: 'No publication date',
      image: cover,
    })
    const missingImage = blogArticleSchema.safeParse({
      title: 'Missing image',
      description: 'No cover image',
      date: new Date('2026-12-01'),
    })

    expect(missingTitle.success).toBe(false)
    expect(missingDescription.success).toBe(false)
    expect(missingDate.success).toBe(false)
    expect(missingImage.success).toBe(false)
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
      image: cover,
    }))

    expect(selectFeaturedArticles(manyFeatured)).toHaveLength(FEATURED_ARTICLES_LIMIT)
  })

  it('splits the newest article as lead and the rest as grid items', () => {
    const published = selectPublishedArticles(sampleArticles)
    const { lead, rest } = splitLeadAndGridArticles(published)

    expect(lead?.title).toBe('Not Featured')
    expect(rest.map(article => article.title)).toEqual([
      'Newest Featured',
      'Older Published',
    ])
  })

  it('returns a null lead for an empty list', () => {
    expect(splitLeadAndGridArticles([])).toEqual({ lead: null, rest: [] })
  })

  it('ranks related articles by shared tags and excludes the current path', () => {
    const relatedPool = [
      {
        title: 'Current Article',
        description: 'Current',
        date: '2026-12-01',
        draft: false,
        path: '/blog/current',
        tags: ['Vue', 'TypeScript'],
        image: cover,
      },
      {
        title: 'Two Shared Tags',
        description: 'Closest match',
        date: '2026-11-01',
        draft: false,
        path: '/blog/two-shared',
        tags: ['vue', 'typescript', 'Testing'],
        image: cover,
      },
      {
        title: 'One Shared Tag Newer',
        description: 'Single overlap, newer',
        date: '2026-11-20',
        draft: false,
        path: '/blog/one-shared-newer',
        tags: ['Vue', 'CSS'],
        image: cover,
      },
      {
        title: 'One Shared Tag Older',
        description: 'Single overlap, older',
        date: '2026-10-01',
        draft: false,
        path: '/blog/one-shared-older',
        tags: ['TypeScript'],
        image: cover,
      },
      {
        title: 'Unrelated',
        description: 'No overlap',
        date: '2026-11-30',
        draft: false,
        path: '/blog/unrelated',
        tags: ['Node.js'],
        image: cover,
      },
      {
        title: 'Draft Related',
        description: 'Should be excluded',
        date: '2026-12-02',
        draft: true,
        path: '/blog/draft-related',
        tags: ['Vue', 'TypeScript'],
        image: cover,
      },
    ]

    const related = selectRelatedArticles(relatedPool, {
      tags: ['Vue', 'TypeScript'],
      currentPath: '/blog/current',
    })

    expect(related.map(article => article.title)).toEqual([
      'Two Shared Tags',
      'One Shared Tag Newer',
      'One Shared Tag Older',
    ])
    expect(related).toHaveLength(RELATED_ARTICLES_LIMIT)
  })

  it('returns no related articles when tags are empty', () => {
    expect(selectRelatedArticles(sampleArticles, {
      tags: [],
      currentPath: '/blog/anything',
    })).toEqual([])
  })
})
