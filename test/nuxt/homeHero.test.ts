import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { portfolio } from '../../app/data/portfolio'
import { socialLinks } from '../../app/data/social'
import HeroSection from '../../app/components/home/HeroSection.vue'
import { withBasePage } from '../utils/paths'

describe('HomeHeroSection', () => {
  it('renders identity copy from the portfolio data module', async () => {
    const wrapper = await mountSuspended(HeroSection)

    expect(wrapper.text()).toContain(portfolio.name)
    expect(wrapper.text()).toContain(portfolio.role)
    expect(wrapper.text()).toContain(portfolio.intro)
    expect(wrapper.get(`a[href="${withBasePage('/blog')}"]`).text()).toMatch(/blog/i)

    for (const link of socialLinks) {
      const anchor = wrapper.get(`a[href="${link.href}"]`)
      expect(anchor.text()).toContain(link.label)
      expect(anchor.find('svg').exists()).toBe(true)
      expect(anchor.attributes('rel')).toContain('noopener')
    }

    expect(wrapper.find('.hero__socials').exists()).toBe(true)
    expect(wrapper.findAll('.hero__socials a')).toHaveLength(socialLinks.length)
  })
})
