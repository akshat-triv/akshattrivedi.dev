import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import {
  PRIVACY_POLICY_HASH_TARGET,
  TERMS_OF_USE_HASH_TARGET,
} from '../../app/utils/legalDocuments'

describe('useLegalDocument', () => {
  it('writes the matching hash for privacy policy and terms of use', async () => {
    await mountSuspended({
      setup() {
        const { activeId, isOpen, open, close } = useLegalDocument()

        close()
        expect(isOpen.value).toBe(false)
        expect(window.location.hash).toBe('')

        open('privacy-policy')
        expect(activeId.value).toBe('privacy-policy')
        expect(isOpen.value).toBe(true)
        expect(window.location.hash).toBe(PRIVACY_POLICY_HASH_TARGET)

        open('terms-of-use')
        expect(activeId.value).toBe('terms-of-use')
        expect(window.location.hash).toBe(TERMS_OF_USE_HASH_TARGET)

        close()
        expect(isOpen.value).toBe(false)
        expect(window.location.hash).toBe('')

        return () => null
      },
      template: '<div />',
    })
  })
})
