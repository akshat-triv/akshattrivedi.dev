import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import SiteFooter from '../../app/components/layout/SiteFooter.vue'

describe('SiteFooter', () => {
  it('renders copyright and a privacy policy control without social profile links', async () => {
    const wrapper = await mountSuspended(SiteFooter)

    expect(wrapper.text()).toMatch(/© \d{4} Akshat Trivedi/)
    expect(wrapper.get('[data-testid="privacy-policy-trigger"]').text()).toBe('Privacy Policy')
    expect(wrapper.findAll('a')).toHaveLength(0)
    expect(wrapper.html()).not.toMatch(/mailto:|@gmail\.com|@outlook\.com/i)
  })

  it('opens the shared privacy policy state when activated', async () => {
    const { isOpen, close } = usePrivacyPolicy()
    close()

    const wrapper = await mountSuspended(SiteFooter)
    await wrapper.get('[data-testid="privacy-policy-trigger"]').trigger('click')
    await nextTick()

    expect(isOpen.value).toBe(true)
    close()
  })
})
