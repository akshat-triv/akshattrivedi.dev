/**
 * Consent gating for live AdSense requests.
 * Mock placeholders never call the ad network and do not require consent.
 * Live requests fail closed until Google Privacy & messaging / TCF signals permit serving.
 */

export const AD_CONSENT_SERVING_STATES = ['unknown', 'permitted', 'denied'] as const

export type AdConsentServing = (typeof AD_CONSENT_SERVING_STATES)[number]

export const AD_STORAGE_STATUSES = [
  'unknown',
  'granted',
  'denied',
  'not_applicable',
] as const

export type AdStorageStatus = (typeof AD_STORAGE_STATUSES)[number]

/** googlefc.ConsentModePurposeStatusEnum values used for ad_storage. */
export const GOOGLE_FC_CONSENT_MODE_PURPOSE = {
  UNKNOWN: 0,
  GRANTED: 1,
  DENIED: 2,
  NOT_APPLICABLE: 3,
} as const

export function parseAdStorageStatus(value: unknown): AdStorageStatus {
  if (value === GOOGLE_FC_CONSENT_MODE_PURPOSE.GRANTED || value === 'granted') {
    return 'granted'
  }

  if (value === GOOGLE_FC_CONSENT_MODE_PURPOSE.DENIED || value === 'denied') {
    return 'denied'
  }

  if (
    value === GOOGLE_FC_CONSENT_MODE_PURPOSE.NOT_APPLICABLE
    || value === 'not_applicable'
  ) {
    return 'not_applicable'
  }

  return 'unknown'
}

/**
 * Resolve whether a live ad tag may be requested.
 * Prefer Google consent-mode ad_storage when present; otherwise use TCF Purpose 1.
 */
export function resolveAdConsentServing(input: {
  ready: boolean
  gdprApplies?: boolean | null
  purpose1Consent?: boolean | null
  adStorageStatus?: AdStorageStatus | null
}): AdConsentServing {
  if (!input.ready) {
    return 'unknown'
  }

  const storage = input.adStorageStatus ?? 'unknown'

  if (storage === 'granted' || storage === 'not_applicable') {
    return 'permitted'
  }

  if (storage === 'denied') {
    return 'denied'
  }

  if (input.gdprApplies === false) {
    return 'permitted'
  }

  if (input.gdprApplies === true) {
    return input.purpose1Consent === true ? 'permitted' : 'denied'
  }

  return 'unknown'
}

export function isLiveAdRequestAllowed(serving: AdConsentServing): boolean {
  return serving === 'permitted'
}

/** Read TCF Purpose 1 (store/access device info) from a TCData-like object. */
export function readPurpose1Consent(tcData: {
  purpose?: { consents?: Record<string | number, boolean | undefined> }
} | null | undefined): boolean | null {
  const consents = tcData?.purpose?.consents
  if (!consents) {
    return null
  }

  const value = consents[1] ?? consents['1']
  return typeof value === 'boolean' ? value : null
}

export function readGdprApplies(tcData: {
  gdprApplies?: boolean
} | null | undefined): boolean | null {
  if (typeof tcData?.gdprApplies !== 'boolean') {
    return null
  }

  return tcData.gdprApplies
}
