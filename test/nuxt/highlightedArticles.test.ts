import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import HighlightedArticles from '../../app/components/home/HighlightedArticles.vue'

const mockArticles = [
  {
    title: 'Draft Featured',
    description: 'Should never appear in the section.',
    date: '2026-12-02',
    featured: true,
    draft: true,
    path: '/blog/drafts/notes-on-edge-caching',
  },
  {
    title: 'Building Reliable Vue Applications',
    description: 'Practical techniques for building maintainable Vue applications.',
    date: '2026-12-01',
    featured: true,
    draft: false,
    path: '/blog/building-reliable-vue-applications',
  },
  {
    title: 'Static Sites with Nuxt Content',
    description: 'How Markdown collections fit together in Nuxt.',
    date: '2026-11-18',
    featured: false,
    draft: false,
    path: '/blog/static-sites-with-nuxt-content',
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
    expect(wrapper.get('a[href="/blog/building-reliable-vue-applications"]').text())
      .toBe('Building Reliable Vue Applications')

    expect(wrapper.text()).not.toContain('Draft Featured')
    expect(wrapper.text()).not.toContain('Should never appear in the section.')
    expect(wrapper.find('a[href="/blog/drafts/notes-on-edge-caching"]').exists()).toBe(false)

    expect(wrapper.text()).not.toContain('Static Sites with Nuxt Content')
  })

  it('links to the full blog listing', async () => {
    const wrapper = await mountSuspended(HighlightedArticles, {
      props: {
        articles: mockArticles,
      },
    })

    const viewAll = wrapper.get('a.highlighted__view-all')
    expect(viewAll.attributes('href')).toBe('/blog')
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
    expect(emptyState.get('a[href="/blog"]').text()).toMatch(/browse the blog/i)
    expect(wrapper.get('a.highlighted__view-all').attributes('href')).toBe('/blog')
    expect(wrapper.findAll('li')).toHaveLength(0)
  })
})
