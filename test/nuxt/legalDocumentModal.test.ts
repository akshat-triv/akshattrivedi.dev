import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { LegalDocument } from '../../app/utils/legalDocuments'
import LegalDocumentModal from '../../app/components/layout/LegalDocumentModal.vue'

const fixturePrivacy: LegalDocument = {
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

const fixtureTerms: LegalDocument = {
  title: 'Terms of Use',
  description: 'Terms governing access to and use of the website.',
  path: '/terms-of-use',
  body: {
    type: 'minimark',
    value: [
      ['p', {}, 'By using the Website, you agree to these Terms.'],
    ],
  },
}

describe('LegalDocumentModal', () => {
  it('renders privacy policy content when opened', async () => {
    const wrapper = await mountSuspended(LegalDocumentModal, {
      props: {
        open: true,
        documentId: 'privacy-policy',
        document: fixturePrivacy,
      },
    })
    await nextTick()

    const dialog = wrapper.get('[data-testid="legal-document-modal"]')
    expect((dialog.element as HTMLDialogElement).open).toBe(true)
    expect(wrapper.get('[data-testid="legal-document-title"]').text()).toBe('Privacy Policy')
    expect(dialog.text()).toMatch(/Umami/i)
  })

  it('renders terms of use content when selected', async () => {
    const wrapper = await mountSuspended(LegalDocumentModal, {
      props: {
        open: true,
        documentId: 'terms-of-use',
        document: fixtureTerms,
      },
    })
    await nextTick()

    expect(wrapper.get('[data-testid="legal-document-title"]').text()).toBe('Terms of Use')
    expect(wrapper.get('[data-testid="legal-document-modal"]').text()).toMatch(/agree to these Terms/i)
  })
})
