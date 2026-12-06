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
    expect(privacyLink.attributes('href')).toBe(PRIVACY_POLICY_PATH)

    const termsLink = wrapper.get('[data-testid="terms-of-use-trigger"]')
    expect(termsLink.text()).toBe('Terms of Use')
    expect(termsLink.attributes('href')).toBe(TERMS_OF_USE_PATH)

    expect(wrapper.findAll('a')).toHaveLength(2)
    expect(wrapper.text()).toContain('·')
    expect(wrapper.html()).not.toMatch(/mailto:|@gmail\.com|@outlook\.com/i)
  })
})
