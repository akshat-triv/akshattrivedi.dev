import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ArticleToc from '../../app/components/blog/ArticleToc.vue'

const headings = [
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
]

describe('ArticleToc', () => {
  it('builds links from the provided heading list', async () => {
    const wrapper = await mountSuspended(ArticleToc, {
      props: {
        headings,
      },
    })

    const nav = wrapper.get('[data-testid="article-toc"]')
    expect(nav.attributes('aria-label')).toBe('On this page')
    expect(nav.classes()).toContain('article-toc')

    for (const heading of headings) {
      const anchor = wrapper.get(`a[href="#${heading.id}"]`)
      expect(anchor.text()).toBe(heading.text)
    }

    expect(wrapper.find('[data-testid="article-toc-pill"]').exists()).toBe(true)
  })

  it('hides when there are fewer than two headings', async () => {
    const wrapper = await mountSuspended(ArticleToc, {
      props: {
        headings: headings.slice(0, 1),
      },
    })

    expect(wrapper.find('[data-testid="article-toc"]').exists()).toBe(false)
  })
})
