import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import BlogIndexPage from '../../app/pages/blog/index.vue'

const mockArticles = [
  {
    title: 'Draft Notes',
    description: 'Should never appear on the blog index.',
    date: '2026-12-02',
    tags: ['Draft'],
    featured: false,
    draft: true,
    path: '/blog/drafts/notes-on-edge-caching',
  },
  {
    title: 'Older Published',
    description: 'Published earlier than the newest post.',
    date: '2026-11-01',
    tags: ['Nuxt'],
    featured: false,
    draft: false,
    path: '/blog/older-published',
  },
  {
    title: 'Newest Published',
    description: 'Latest published post for sorting checks.',
    date: '2026-12-01',
    tags: ['Vue', 'TypeScript'],
    featured: true,
    draft: false,
    path: '/blog/newest-published',
  },
]

describe('Blog index page', () => {
  it('lists published posts sorted by date descending and excludes drafts', async () => {
    const wrapper = await mountSuspended(BlogIndexPage, {
      props: {
        articles: mockArticles,
      },
    })

    expect(wrapper.text()).toContain('Newest Published')
    expect(wrapper.text()).toContain('Older Published')
    expect(wrapper.text()).toContain('Vue')
    expect(wrapper.text()).toContain('TypeScript')
    expect(wrapper.text()).toContain('Nuxt')

    expect(wrapper.get('a[href="/blog/newest-published"]').text()).toBe('Newest Published')
    expect(wrapper.get('a[href="/blog/older-published"]').text()).toBe('Older Published')

    const titles = wrapper.findAll('.article-card__title').map(node => node.text())
    expect(titles).toEqual(['Newest Published', 'Older Published'])

    expect(wrapper.text()).not.toContain('Draft Notes')
    expect(wrapper.text()).not.toContain('Should never appear on the blog index.')
    expect(wrapper.find('a[href="/blog/drafts/notes-on-edge-caching"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="blog-empty"]').exists()).toBe(false)
  })

  it('shows an empty state when there are no published posts', async () => {
    const wrapper = await mountSuspended(BlogIndexPage, {
      props: {
        articles: [],
      },
    })

    const emptyState = wrapper.get('[data-testid="blog-empty"]')
    expect(emptyState.text()).toMatch(/no articles published yet/i)
    expect(wrapper.find('[data-testid="blog-article-list"]').exists()).toBe(false)
    expect(wrapper.findAll('.article-card')).toHaveLength(0)
  })
})
