import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { PrivacyPolicyDocument } from '../../app/utils/privacyPolicy'
import PrivacyPolicyModal from '../../app/components/layout/PrivacyPolicyModal.vue'

const fixturePolicy: PrivacyPolicyDocument = {
  title: 'Privacy Policy',
  description: 'Learn how this website handles visitor information.',
  path: '/privacy-policy',
  body: {
    type: 'minimark',
    value: [
      ['p', {}, 'This website uses Umami for privacy-focused analytics.'],
    ],
  },
}

describe('PrivacyPolicyModal', () => {
  it('renders markdown content when opened', async () => {
    const wrapper = await mountSuspended(PrivacyPolicyModal, {
      props: {
        open: true,
        policy: fixturePolicy,
      },
    })
    await nextTick()

    const dialog = wrapper.get('dialog')
    expect((dialog.element as HTMLDialogElement).open).toBe(true)
    expect(dialog.text()).toContain('Privacy Policy')
    expect(dialog.text()).toMatch(/Umami/i)
  })
})
