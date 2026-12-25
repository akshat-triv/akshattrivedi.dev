import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import BlogIndexPage from '../../app/pages/blog/index.vue'
import { withBasePage } from '../utils/paths'

const mockArticles = [
  {
    title: 'Draft Notes',
    description: 'Should never appear on the blog index.',
    date: '2026-12-02',
    tags: ['Draft'],
    featured: false,
    draft: true,
    path: '/blog/drafts/notes-on-edge-caching',
    image: {
      src: '/images/blog/notes-on-edge-caching-cover.svg',
      alt: 'Draft cover',
    },
  },
  {
    title: 'Older Published',
    description: 'Published earlier than the newest post.',
    date: '2026-11-01',
    tags: ['Nuxt'],
    featured: false,
    draft: false,
    path: '/blog/older-published',
    image: {
      src: '/images/blog/static-sites-with-nuxt-content-cover.svg',
      alt: 'Older published cover',
    },
  },
  {
    title: 'Middle Published',
    description: 'Sits in the grid below the lead article.',
    date: '2026-11-20',
    tags: ['Testing'],
    featured: true,
    draft: false,
    path: '/blog/middle-published',
    image: {
      src: '/images/blog/testing-vue-seams-cover.svg',
      alt: 'Middle published cover',
    },
  },
  {
    title: 'Newest Published',
    description: 'Latest published post for sorting checks.',
    date: '2026-12-01',
    tags: ['Vue', 'TypeScript'],
    featured: true,
    draft: false,
    path: '/blog/newest-published',
    image: {
      src: '/images/blog/building-reliable-vue-applications-cover.svg',
      alt: 'Newest published cover',
    },
  },
]

describe('Blog index page', () => {
  it('lists published posts with a lead article and a grid, excluding drafts', async () => {
    const wrapper = await mountSuspended(BlogIndexPage, {
      props: {
        articles: mockArticles,
      },
    })

    expect(wrapper.text()).toContain('Newest Published')
    expect(wrapper.text()).toContain('Middle Published')
    expect(wrapper.text()).toContain('Older Published')
    expect(wrapper.text()).toContain('Vue')
    expect(wrapper.text()).toContain('TypeScript')
    expect(wrapper.text()).toContain('Nuxt')

    const lead = wrapper.get('[data-testid="blog-lead-article"]')
    expect(lead.get(`a.article-card__link[href="${withBasePage('/blog/newest-published')}"]`).text()).toBe('Newest Published')
    expect(lead.classes()).toContain('blog-index__lead')
    expect(lead.find('.article-card--lead').exists()).toBe(true)

    const grid = wrapper.get('[data-testid="blog-article-grid"]')
    expect(grid.get(`a.article-card__link[href="${withBasePage('/blog/middle-published')}"]`).text()).toBe('Middle Published')
    expect(grid.get(`a.article-card__link[href="${withBasePage('/blog/older-published')}"]`).text()).toBe('Older Published')
    expect(grid.find(`a.article-card__link[href="${withBasePage('/blog/newest-published')}"]`).exists()).toBe(false)

    expect(wrapper.text()).not.toContain('Draft Notes')
    expect(wrapper.text()).not.toContain('Should never appear on the blog index.')
    expect(wrapper.find(`a.article-card__link[href="${withBasePage('/blog/drafts/notes-on-edge-caching')}"]`).exists()).toBe(false)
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
