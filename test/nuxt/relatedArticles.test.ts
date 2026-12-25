import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import RelatedArticles from '../../app/components/blog/RelatedArticles.vue'
import { withBasePage } from '../utils/paths'

const cover = {
  src: '/images/blog/building-reliable-vue-applications-cover.svg',
  alt: 'Sample cover',
}

const candidates = [
  {
    title: 'Current Article',
    description: 'The page being read.',
    date: '2026-12-01',
    draft: false,
    path: '/blog/current-article',
    tags: ['Vue', 'TypeScript'],
    image: cover,
  },
  {
    title: 'Related Vue Guide',
    description: 'Shares both tags.',
    date: '2026-11-18',
    draft: false,
    path: '/blog/related-vue-guide',
    tags: ['Vue', 'TypeScript'],
    image: cover,
  },
  {
    title: 'Related TypeScript Notes',
    description: 'Shares one tag.',
    date: '2026-11-10',
    draft: false,
    path: '/blog/related-typescript-notes',
    tags: ['TypeScript'],
    image: cover,
  },
  {
    title: 'Unrelated Backend Post',
    description: 'No shared tags.',
    date: '2026-11-25',
    draft: false,
    path: '/blog/unrelated-backend',
    tags: ['Node.js'],
    image: cover,
  },
]

describe('BlogRelatedArticles', () => {
  it('renders related articles ranked by shared tags', async () => {
    const wrapper = await mountSuspended(RelatedArticles, {
      props: {
        tags: ['Vue', 'TypeScript'],
        currentPath: '/blog/current-article',
        articles: candidates,
      },
    })

    const section = wrapper.get('[data-testid="related-articles"]')
    expect(section.text()).toContain('Related Articles')
    expect(section.text()).toContain('Related Vue Guide')
    expect(section.text()).toContain('Related TypeScript Notes')
    expect(section.text()).not.toContain('Current Article')
    expect(section.text()).not.toContain('Unrelated Backend Post')
    expect(wrapper.find(`a[href="${withBasePage('/blog/related-vue-guide')}"]`).exists()).toBe(true)
  })

  it('hides the section when no related articles match', async () => {
    const wrapper = await mountSuspended(RelatedArticles, {
      props: {
        tags: ['Vue'],
        currentPath: '/blog/current-article',
        articles: [
          {
            title: 'Only Backend',
            description: 'No overlap',
            date: '2026-11-01',
            draft: false,
            path: '/blog/only-backend',
            tags: ['Node.js'],
            image: cover,
          },
        ],
      },
    })

    expect(wrapper.find('[data-testid="related-articles"]').exists()).toBe(false)
  })
})
