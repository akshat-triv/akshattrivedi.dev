import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import SiteFooter from '../../app/components/layout/SiteFooter.vue'
import {
  PRIVACY_POLICY_HASH_TARGET,
  TERMS_OF_USE_HASH_TARGET,
} from '../../app/utils/legalDocuments'

describe('SiteFooter', () => {
  it('renders copyright and legal deep links without social profile links', async () => {
    const wrapper = await mountSuspended(SiteFooter)

    expect(wrapper.text()).toMatch(/© \d{4} Akshat Trivedi/)

    const privacyLink = wrapper.get('[data-testid="privacy-policy-trigger"]')
    expect(privacyLink.text()).toBe('Privacy Policy')
    expect(privacyLink.attributes('href')).toBe(PRIVACY_POLICY_HASH_TARGET)

    const termsLink = wrapper.get('[data-testid="terms-of-use-trigger"]')
    expect(termsLink.text()).toBe('Terms of Use')
    expect(termsLink.attributes('href')).toBe(TERMS_OF_USE_HASH_TARGET)

    expect(wrapper.findAll('a')).toHaveLength(2)
    expect(wrapper.html()).not.toMatch(/mailto:|@gmail\.com|@outlook\.com/i)
  })

  it('opens privacy policy and terms of use from the footer links', async () => {
    const { activeId, close } = useLegalDocument()
    close()

    const wrapper = await mountSuspended(SiteFooter)

    await wrapper.get('[data-testid="privacy-policy-trigger"]').trigger('click')
    await nextTick()
    expect(activeId.value).toBe('privacy-policy')

    await wrapper.get('[data-testid="terms-of-use-trigger"]').trigger('click')
    await nextTick()
    expect(activeId.value).toBe('terms-of-use')

    close()
  })
})
