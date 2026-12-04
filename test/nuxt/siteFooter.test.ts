import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { PrivacyPolicyDocument } from '../../app/utils/privacyPolicy'
import SiteFooter from '../../app/components/layout/SiteFooter.vue'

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

describe('SiteFooter', () => {
  it('renders copyright and a privacy policy control without social profile links', async () => {
    const wrapper = await mountSuspended(SiteFooter, {
      props: {
        privacyPolicy: fixturePolicy,
      },
    })

    expect(wrapper.text()).toMatch(/© \d{4} Akshat Trivedi/)
    expect(wrapper.get('[data-testid="privacy-policy-trigger"]').text()).toBe('Privacy Policy')
    expect(wrapper.findAll('a')).toHaveLength(0)
    expect(wrapper.html()).not.toMatch(/mailto:|@gmail\.com|@outlook\.com/i)
  })

  it('opens the privacy policy modal with Nuxt Content markdown', async () => {
    const wrapper = await mountSuspended(SiteFooter, {
      props: {
        privacyPolicy: fixturePolicy,
      },
    })
    const trigger = wrapper.get('[data-testid="privacy-policy-trigger"]')

    await trigger.trigger('click')
    await nextTick()

    const dialog = wrapper.get('dialog')
    expect((dialog.element as HTMLDialogElement).open).toBe(true)
    expect(dialog.text()).toContain('Privacy Policy')
    expect(dialog.text()).toMatch(/Umami/i)
  })
})
