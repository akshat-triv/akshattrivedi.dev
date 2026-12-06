import { describe, expect, it } from 'vitest'
import {
  PRIVACY_POLICY_PATH,
  TERMS_OF_USE_PATH,
  getLegalDocumentPath,
  readLegalDocumentIdFromHash,
} from '../../app/utils/legalDocuments'

describe('legalDocuments hash redirect helpers', () => {
  it('resolves legacy privacy-policy and terms-of-use hashes', () => {
    expect(readLegalDocumentIdFromHash('#privacy-policy')).toBe('privacy-policy')
    expect(readLegalDocumentIdFromHash('privacy-policy')).toBe('privacy-policy')
    expect(readLegalDocumentIdFromHash('#terms-of-use')).toBe('terms-of-use')
    expect(readLegalDocumentIdFromHash('terms-of-use')).toBe('terms-of-use')
  })

  it('ignores unrelated hashes', () => {
    expect(readLegalDocumentIdFromHash('#main-content')).toBeNull()
    expect(readLegalDocumentIdFromHash('')).toBeNull()
    expect(readLegalDocumentIdFromHash('#')).toBeNull()
  })

  it('maps legal document ids to dedicated page paths', () => {
    expect(getLegalDocumentPath('privacy-policy')).toBe(PRIVACY_POLICY_PATH)
    expect(getLegalDocumentPath('terms-of-use')).toBe(TERMS_OF_USE_PATH)
    expect(PRIVACY_POLICY_PATH).toBe('/privacy-policy')
    expect(TERMS_OF_USE_PATH).toBe('/terms-of-use')
  })
})
