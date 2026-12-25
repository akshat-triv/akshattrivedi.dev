import { describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import PrivacyChoices from '../../app/components/ads/PrivacyChoices.vue'
import { PRIVACY_POLICY_PATH } from '../../app/utils/legalDocuments'

const runtimeConfigState = vi.hoisted(() => ({
  adsMode: 'disabled' as 'disabled' | 'mock' | 'live',
}))

mockNuxtImport('useRuntimeConfig', () => {
  return () => ({
    app: {
      baseURL: '/',
    },
    public: {
      siteUrl: 'https://akshattrivedi.dev',
      get adsMode() {
        return runtimeConfigState.adsMode
      },
    },
  })
})

describe('AdsPrivacyChoices', () => {
  it('links to the Privacy Policy advertising section when ads are not live', async () => {
    runtimeConfigState.adsMode = 'disabled'

    const wrapper = await mountSuspended(PrivacyChoices)

    const link = wrapper.get('[data-testid="privacy-choices-fallback"]')
    expect(link.text()).toMatch(/advertising privacy/i)
    expect(link.attributes('href')).toContain(`${PRIVACY_POLICY_PATH}/`)
    expect(wrapper.find('[data-testid="privacy-choices"]').exists()).toBe(false)
  })

  it('shows a Privacy choices control in live mode', async () => {
    runtimeConfigState.adsMode = 'live'

    const wrapper = await mountSuspended(PrivacyChoices)

    expect(wrapper.find('[data-testid="privacy-choices"]').exists()).toBe(true)
    expect(wrapper.get('[data-testid="privacy-choices"]').text()).toMatch(/privacy choices/i)
  })
})
