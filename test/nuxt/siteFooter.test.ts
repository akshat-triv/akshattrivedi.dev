import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import SiteFooter from '../../app/components/layout/SiteFooter.vue'
import {
  PRIVACY_POLICY_PATH,
  TERMS_OF_USE_PATH,
} from '../../app/utils/legalDocuments'

describe('SiteFooter', () => {
  it('renders copyright and legal page links without social profile links', async () => {
    const wrapper = await mountSuspended(SiteFooter)

    expect(wrapper.text()).toMatch(/© \d{4} Akshat Trivedi\. All rights reserved\./)

    const privacyLink = wrapper.get('[data-testid="privacy-policy-trigger"]')
    expect(privacyLink.text()).toBe('Privacy Policy')
    expect(privacyLink.attributes('href')).toBe(`${PRIVACY_POLICY_PATH}/`)

    const termsLink = wrapper.get('[data-testid="terms-of-use-trigger"]')
    expect(termsLink.text()).toBe('Terms of Use')
    expect(termsLink.attributes('href')).toBe(`${TERMS_OF_USE_PATH}/`)

    const advertisingPrivacy = wrapper.get('[data-testid="privacy-choices-fallback"]')
    expect(advertisingPrivacy.text()).toMatch(/advertising privacy/i)
    expect(advertisingPrivacy.attributes('href')).toContain(`${PRIVACY_POLICY_PATH}/`)

    expect(wrapper.find('[data-testid="privacy-choices"]').exists()).toBe(false)
    expect(wrapper.findAll('a').length).toBeGreaterThanOrEqual(3)
    expect(wrapper.text()).toContain('·')
    expect(wrapper.html()).not.toMatch(/mailto:|@gmail\.com|@outlook\.com/i)
  })
})
