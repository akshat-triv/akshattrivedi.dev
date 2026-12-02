import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { portfolio } from '../../app/data/portfolio'
import { socialLinks } from '../../app/data/social'
import HeroSection from '../../app/components/home/HeroSection.vue'

describe('HomeHeroSection', () => {
  it('renders identity copy from the portfolio data module', async () => {
    const wrapper = await mountSuspended(HeroSection, {
      props: {
        forceFallback: true,
      },
    })

    expect(wrapper.text()).toContain(portfolio.name)
    expect(wrapper.text()).toContain(portfolio.role)
    expect(wrapper.text()).toContain(portfolio.intro)
    expect(wrapper.get('a[href="/blog"]').text()).toMatch(/blog/i)

    for (const link of socialLinks) {
      const anchor = wrapper.get(`a[href="${link.href}"]`)
      expect(anchor.text()).toBe(link.label)
      expect(anchor.attributes('rel')).toContain('noopener')
    }
  })

  it('shows the static scene fallback when forceFallback is set', async () => {
    const wrapper = await mountSuspended(HeroSection, {
      props: {
        forceFallback: true,
      },
    })

    expect(wrapper.find('[data-testid="hero-scene-fallback"]').exists()).toBe(true)
  })
})
