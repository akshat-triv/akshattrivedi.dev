/**
 * @vitest-environment happy-dom
 */
import { afterEach, describe, expect, it } from 'vitest'
import {
  PRIVACY_POLICY_HASH_TARGET,
  TERMS_OF_USE_HASH_TARGET,
  isPrivacyPolicyHashActive,
  isTermsOfUseHashActive,
  readActiveLegalDocumentId,
  writeLegalDocumentHash,
} from '../../app/utils/legalDocuments'

describe('legalDocuments hash helpers', () => {
  afterEach(() => {
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${window.location.search}`,
    )
  })

  it('writes and clears privacy-policy and terms-of-use hashes', () => {
    writeLegalDocumentHash('privacy-policy')
    expect(window.location.hash).toBe(PRIVACY_POLICY_HASH_TARGET)
    expect(isPrivacyPolicyHashActive()).toBe(true)
    expect(readActiveLegalDocumentId()).toBe('privacy-policy')

    writeLegalDocumentHash('terms-of-use')
    expect(window.location.hash).toBe(TERMS_OF_USE_HASH_TARGET)
    expect(isTermsOfUseHashActive()).toBe(true)
    expect(isPrivacyPolicyHashActive()).toBe(false)

    writeLegalDocumentHash(null)
    expect(window.location.hash).toBe('')
    expect(readActiveLegalDocumentId()).toBeNull()
  })

  it('does not clear an unrelated hash', () => {
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${window.location.search}#main-content`,
    )

    writeLegalDocumentHash(null)
    expect(window.location.hash).toBe('#main-content')
  })
})
