import {
  type AdConsentServing,
  type AdStorageStatus,
  isLiveAdRequestAllowed,
  parseAdStorageStatus,
  readGdprApplies,
  readPurpose1Consent,
  resolveAdConsentServing,
} from '~/utils/adConsent'
import { parseAdsMode } from '~/utils/adsMode'

interface GoogleFcApi {
  callbackQueue?: Array<Record<string, () => void> | (() => void)>
  showRevocationMessage?: () => void
  getGoogleConsentModeValues?: () => {
    adStoragePurposeConsentStatus?: number
  }
}

interface TcfApi {
  (
    command: 'addEventListener',
    version: number,
    callback: (tcData: {
      gdprApplies?: boolean
      purpose?: { consents?: Record<string | number, boolean | undefined> }
      eventStatus?: string
    }, success: boolean) => void,
  ): void
}

declare global {
  interface Window {
    googlefc?: GoogleFcApi
    __tcfapi?: TcfApi
  }
}

function getGoogleFc(): GoogleFcApi | undefined {
  if (!import.meta.client) {
    return undefined
  }

  window.googlefc = window.googlefc || {}
  window.googlefc.callbackQueue = window.googlefc.callbackQueue || []
  return window.googlefc
}

function queueGoogleFcCallback(key: string, callback: () => void) {
  const googlefc = getGoogleFc()
  if (!googlefc?.callbackQueue) {
    return
  }

  googlefc.callbackQueue.push({ [key]: callback })
}

function readConsentModeAdStorage(): AdStorageStatus {
  try {
    const values = window.googlefc?.getGoogleConsentModeValues?.()
    return parseAdStorageStatus(values?.adStoragePurposeConsentStatus)
  }
  catch {
    return 'unknown'
  }
}

function readTcfSnapshot(): {
  gdprApplies: boolean | null
  purpose1Consent: boolean | null
} {
  if (typeof window.__tcfapi !== 'function') {
    return { gdprApplies: null, purpose1Consent: null }
  }

  let gdprApplies: boolean | null = null
  let purpose1Consent: boolean | null = null

  try {
    window.__tcfapi('addEventListener', 2, (tcData, success) => {
      if (!success) {
        return
      }

      gdprApplies = readGdprApplies(tcData)
      purpose1Consent = readPurpose1Consent(tcData)
    })
  }
  catch {
    return { gdprApplies: null, purpose1Consent: null }
  }

  return { gdprApplies, purpose1Consent }
}

/**
 * Consent state for live AdSense. Mock mode never needs this for network calls.
 * Defaults to unknown (fail closed) until Privacy & messaging / TCF data is ready.
 */
export function useAdConsent() {
  const runtimeConfig = useRuntimeConfig()
  const adsMode = computed(() => parseAdsMode(runtimeConfig.public.adsMode))

  const consentServing = useState<AdConsentServing>(
    'ad-consent-serving',
    () => 'unknown',
  )
  const privacyApiReady = useState<boolean>('ad-consent-api-ready', () => false)
  const listening = useState<boolean>('ad-consent-listening', () => false)

  const mayRequestLiveAds = computed(() =>
    adsMode.value === 'live' && isLiveAdRequestAllowed(consentServing.value),
  )

  function refreshFromApis() {
    if (!import.meta.client) {
      return
    }

    const storage = readConsentModeAdStorage()
    const tcf = readTcfSnapshot()

    consentServing.value = resolveAdConsentServing({
      ready: true,
      adStorageStatus: storage,
      gdprApplies: tcf.gdprApplies,
      purpose1Consent: tcf.purpose1Consent,
    })
  }

  function ensureListeners() {
    if (!import.meta.client || listening.value) {
      return
    }

    listening.value = true

    queueGoogleFcCallback('CONSENT_API_READY', () => {
      privacyApiReady.value = true
    })

    queueGoogleFcCallback('CONSENT_DATA_READY', () => {
      privacyApiReady.value = true
      refreshFromApis()
    })

    queueGoogleFcCallback('CONSENT_MODE_DATA_READY', () => {
      privacyApiReady.value = true
      refreshFromApis()
    })
  }

  /**
   * Re-open Google Privacy & messaging preferences when the API is available.
   * Returns false when the CMP UI cannot be shown (e.g. ads/CMP not loaded yet).
   */
  function openPrivacyPreferences(): boolean {
    if (!import.meta.client) {
      return false
    }

    ensureListeners()
    const show = window.googlefc?.showRevocationMessage
    if (typeof show !== 'function') {
      return false
    }

    try {
      show()
      // After revocation UI, consent may change — stay fail-closed until refreshed.
      consentServing.value = 'unknown'
      return true
    }
    catch {
      return false
    }
  }

  if (import.meta.client && adsMode.value === 'live') {
    ensureListeners()
  }

  return {
    adsMode,
    consentServing: readonly(consentServing),
    privacyApiReady: readonly(privacyApiReady),
    mayRequestLiveAds,
    ensureListeners,
    openPrivacyPreferences,
    refreshFromApis,
  }
}
