import { describe, expect, it } from 'vitest'
import {
  GOOGLE_FC_CONSENT_MODE_PURPOSE,
  isLiveAdRequestAllowed,
  parseAdStorageStatus,
  readGdprApplies,
  readPurpose1Consent,
  resolveAdConsentServing,
} from '../../app/utils/adConsent'

describe('adConsent', () => {
  it('parses Google consent-mode ad_storage statuses', () => {
    expect(parseAdStorageStatus(GOOGLE_FC_CONSENT_MODE_PURPOSE.GRANTED)).toBe('granted')
    expect(parseAdStorageStatus(GOOGLE_FC_CONSENT_MODE_PURPOSE.DENIED)).toBe('denied')
    expect(parseAdStorageStatus(GOOGLE_FC_CONSENT_MODE_PURPOSE.NOT_APPLICABLE)).toBe(
      'not_applicable',
    )
    expect(parseAdStorageStatus(GOOGLE_FC_CONSENT_MODE_PURPOSE.UNKNOWN)).toBe('unknown')
    expect(parseAdStorageStatus('granted')).toBe('granted')
  })

  it('fails closed until consent data is ready', () => {
    expect(resolveAdConsentServing({
      ready: false,
      adStorageStatus: 'granted',
    })).toBe('unknown')
  })

  it('permits live serving when ad_storage is granted or not applicable', () => {
    expect(resolveAdConsentServing({
      ready: true,
      adStorageStatus: 'granted',
    })).toBe('permitted')
    expect(resolveAdConsentServing({
      ready: true,
      adStorageStatus: 'not_applicable',
    })).toBe('permitted')
  })

  it('denies live serving when ad_storage is denied', () => {
    expect(resolveAdConsentServing({
      ready: true,
      adStorageStatus: 'denied',
      gdprApplies: false,
      purpose1Consent: true,
    })).toBe('denied')
  })

  it('uses TCF Purpose 1 when consent-mode storage is unknown', () => {
    expect(resolveAdConsentServing({
      ready: true,
      adStorageStatus: 'unknown',
      gdprApplies: true,
      purpose1Consent: true,
    })).toBe('permitted')
    expect(resolveAdConsentServing({
      ready: true,
      adStorageStatus: 'unknown',
      gdprApplies: true,
      purpose1Consent: false,
    })).toBe('denied')
    expect(resolveAdConsentServing({
      ready: true,
      adStorageStatus: 'unknown',
      gdprApplies: false,
    })).toBe('permitted')
  })

  it('reads Purpose 1 and gdprApplies from TCData-like objects', () => {
    expect(readPurpose1Consent({ purpose: { consents: { 1: true } } })).toBe(true)
    expect(readPurpose1Consent({ purpose: { consents: { 1: false } } })).toBe(false)
    expect(readPurpose1Consent({})).toBe(null)
    expect(readGdprApplies({ gdprApplies: true })).toBe(true)
    expect(readGdprApplies({})).toBe(null)
  })

  it('only allows live ad requests when serving is permitted', () => {
    expect(isLiveAdRequestAllowed('permitted')).toBe(true)
    expect(isLiveAdRequestAllowed('unknown')).toBe(false)
    expect(isLiveAdRequestAllowed('denied')).toBe(false)
  })
})
