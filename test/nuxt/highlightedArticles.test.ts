import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import HighlightedArticles from '../../app/components/home/HighlightedArticles.vue'
import { withBase, withBasePage } from '../utils/paths'

const mockArticles = [
  {
    title: 'Draft Featured',
    description: 'Should never appear in the section.',
    date: '2026-12-02',
    featured: true,
    draft: true,
    path: '/blog/drafts/notes-on-edge-caching',
    image: {
      src: '/images/blog/notes-on-edge-caching-cover.svg',
      alt: 'Draft cover',
    },
  },
  {
    title: 'Building Reliable Vue Applications',
    description: 'Practical techniques for building maintainable Vue applications.',
    date: '2026-12-01',
    featured: true,
    draft: false,
    path: '/blog/building-reliable-vue-applications',
    image: {
      src: '/images/blog/building-reliable-vue-applications-cover.svg',
      alt: 'Vue reliability cover',
    },
  },
  {
    title: 'Static Sites with Nuxt Content',
    description: 'How Markdown collections fit together in Nuxt.',
    date: '2026-11-18',
    featured: true,
    draft: false,
    path: '/blog/static-sites-with-nuxt-content',
    image: {
      src: '/images/blog/static-sites-with-nuxt-content-cover.svg',
      alt: 'Nuxt Content cover',
    },
  },
  {
    title: 'Testing the Seams in Vue Apps',
    description: 'Where unit and component tests earn their keep.',
    date: '2026-11-25',
    featured: true,
    draft: false,
    path: '/blog/testing-vue-seams',
    image: {
      src: '/images/blog/testing-vue-seams-cover.svg',
      alt: 'Testing seams cover',
    },
  },
]

describe('HomeHighlightedArticles', () => {
  it('renders featured published articles and omits drafts', async () => {
    const wrapper = await mountSuspended(HighlightedArticles, {
      props: {
        articles: mockArticles,
      },
    })

    expect(wrapper.text()).toContain('Building Reliable Vue Applications')
    expect(wrapper.text()).toContain(
      'Practical techniques for building maintainable Vue applications.',
    )
    expect(
      wrapper.get(
        `a.article-card__link[href="${withBasePage('/blog/building-reliable-vue-applications')}"]`,
      ).text(),
    ).toBe('Building Reliable Vue Applications')
    expect(
      wrapper.get(
        `img[src="${withBase('/images/blog/building-reliable-vue-applications-cover.svg')}"]`,
      ).attributes('alt'),
    ).toBe('Vue reliability cover')

    expect(wrapper.text()).not.toContain('Draft Featured')
    expect(wrapper.text()).not.toContain('Should never appear in the section.')
    expect(
      wrapper.find(
        `a.article-card__link[href="${withBasePage('/blog/drafts/notes-on-edge-caching')}"]`,
      ).exists(),
    ).toBe(false)

    expect(wrapper.text()).toContain('Static Sites with Nuxt Content')
    expect(wrapper.text()).toContain('Testing the Seams in Vue Apps')
    expect(wrapper.findAll('.article-card--compact')).toHaveLength(3)
  })

  it('links to the full blog listing', async () => {
    const wrapper = await mountSuspended(HighlightedArticles, {
      props: {
        articles: mockArticles,
      },
    })

    const viewAll = wrapper.get('a.highlighted__view-all')
    expect(viewAll.attributes('href')).toBe(withBasePage('/blog'))
    expect(viewAll.text()).toMatch(/view all/i)
  })

  it('shows an empty state when no featured articles are available', async () => {
    const wrapper = await mountSuspended(HighlightedArticles, {
      props: {
        articles: [],
      },
    })

    const emptyState = wrapper.get('[data-testid="highlighted-articles-empty"]')
    expect(emptyState.text()).toMatch(/no featured articles/i)
    expect(emptyState.get(`a[href="${withBasePage('/blog')}"]`).text()).toMatch(/browse the blog/i)
    expect(wrapper.get('a.highlighted__view-all').attributes('href')).toBe(withBasePage('/blog'))
    expect(wrapper.findAll('li')).toHaveLength(0)
  })
})
