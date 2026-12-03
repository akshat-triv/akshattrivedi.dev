import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import SiteHeader from '../../app/components/layout/SiteHeader.vue'
import { withBase } from '../utils/paths'

describe('SiteHeader', () => {
  it('links to home and blog and exposes an accessible theme toggle', async () => {
    const wrapper = await mountSuspended(SiteHeader)

    const homeLinks = wrapper.findAll('a').filter(link => link.attributes('href') === withBase('/'))
    const blogLinks = wrapper.findAll('a').filter(link => link.attributes('href') === withBase('/blog'))
    const themeToggle = wrapper.get('button')

    expect(homeLinks.length).toBeGreaterThanOrEqual(1)
    expect(homeLinks.some(link => /akshat trivedi/i.test(link.attributes('aria-label') ?? ''))).toBe(true)
    expect(blogLinks).toHaveLength(1)
    expect(blogLinks[0]?.text()).toBe('Blog')
    expect(themeToggle.attributes('aria-label')).toMatch(/theme/i)
  })
})
