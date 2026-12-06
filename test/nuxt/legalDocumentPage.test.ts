import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { LegalDocument } from '../../app/utils/legalDocuments'
import LegalDocumentPage from '../../app/components/layout/LegalDocumentPage.vue'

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

describe('LegalDocumentPage', () => {
  it('renders privacy policy content', async () => {
    const wrapper = await mountSuspended(LegalDocumentPage, {
      props: {
        documentId: 'privacy-policy',
        document: fixturePrivacy,
      },
    })

    expect(wrapper.get('[data-testid="legal-document-title"]').text()).toBe('Privacy Policy')
    expect(wrapper.get('[data-testid="legal-document-body"]').text()).toMatch(/Umami/i)
  })

  it('renders terms of use content', async () => {
    const wrapper = await mountSuspended(LegalDocumentPage, {
      props: {
        documentId: 'terms-of-use',
        document: fixtureTerms,
      },
    })

    expect(wrapper.get('[data-testid="legal-document-title"]').text()).toBe('Terms of Use')
    expect(wrapper.get('[data-testid="legal-document-body"]').text()).toMatch(/agree to these Terms/i)
  })
})
