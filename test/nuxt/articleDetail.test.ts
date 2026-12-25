import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { BlogArticleDetail } from '../../app/utils/blog'
import ArticleDetailPage from '../../app/pages/blog/[...slug].vue'
import { withBase, withBasePage } from '../utils/paths'

const fixtureArticle: BlogArticleDetail = {
  title: 'Building Reliable Vue Applications',
  description: 'Sample article: practical techniques for building maintainable Vue applications with TypeScript.',
  date: '2026-12-01',
  tags: ['Vue', 'TypeScript'],
  featured: true,
  draft: false,
  path: '/blog/building-reliable-vue-applications',
  image: {
    src: '/images/blog/building-reliable-vue-applications-cover.svg',
    alt: 'Abstract cover illustrating connected Vue components with clear boundaries',
  },
  body: {
    type: 'root',
    children: [],
    toc: {
      links: [
        {
          id: 'prefer-explicit-contracts',
          text: 'Prefer explicit contracts',
          depth: 2,
        },
        {
          id: 'keep-components-focused',
          text: 'Keep components focused',
          depth: 2,
        },
        {
          id: 'test-the-seams',
          text: 'Test the seams',
          depth: 2,
        },
      ],
    },
  },
}

const relatedCandidates = [
  {
    title: 'Building Reliable Vue Applications',
    description: fixtureArticle.description,
    date: '2026-12-01',
    draft: false,
    path: '/blog/building-reliable-vue-applications',
    tags: ['Vue', 'TypeScript'],
    image: fixtureArticle.image,
  },
  {
    title: 'Typed Vue Patterns',
    description: 'Related article sharing Vue and TypeScript tags.',
    date: '2026-11-20',
    draft: false,
    path: '/blog/typed-vue-patterns',
    tags: ['Vue', 'TypeScript'],
    image: fixtureArticle.image,
  },
]

describe('Article detail page', () => {
  it('renders title and metadata from a known article fixture', async () => {
    const wrapper = await mountSuspended(ArticleDetailPage, {
      props: {
        article: fixtureArticle,
        relatedArticles: relatedCandidates,
      },
    })

    expect(wrapper.get('[data-testid="article-title"]').text()).toBe(
      'Building Reliable Vue Applications',
    )
    expect(wrapper.text()).toContain(fixtureArticle.description)
    expect(wrapper.text()).toContain('Vue')
    expect(wrapper.text()).toContain('TypeScript')
    expect(wrapper.get(`a[href="${withBasePage('/blog')}"]`).text()).toMatch(/back to blog/i)

    const cover = wrapper.get('[data-testid="article-cover"] img')
    expect(cover.attributes('src')).toBe(withBase(fixtureArticle.image.src))
    expect(cover.attributes('alt')).toBe(fixtureArticle.image.alt)

    expect(wrapper.get('a[href="#prefer-explicit-contracts"]').text()).toBe(
      'Prefer explicit contracts',
    )
    expect(wrapper.find('[data-testid="article-toc"]').exists()).toBe(true)

    const bars = wrapper.findAll('[data-testid="engagement-bar"]')
    expect(bars).toHaveLength(2)
    expect(bars[0]!.attributes('data-placement')).toBe('header')
    expect(bars[1]!.attributes('data-placement')).toBe('footer')
    expect(wrapper.find('#comments').exists()).toBe(true)
    expect(wrapper.find('[data-testid="article-comments"]').exists()).toBe(true)

    const related = wrapper.get('[data-testid="related-articles"]')
    expect(related.text()).toContain('Related Articles')
    expect(related.text()).toContain('Typed Vue Patterns')
    expect(related.text()).not.toContain('Building Reliable Vue Applications')

    // Default adsMode is disabled — no sidebar ad chrome on the article page.
    expect(wrapper.find('[data-testid="article-sidebar-ad"]').exists()).toBe(false)
  })
})
