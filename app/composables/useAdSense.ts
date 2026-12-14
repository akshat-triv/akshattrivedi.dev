import { normalizeAdSenseClient } from '~/utils/adsMode'

export const ADSENSE_SCRIPT_ELEMENT_ID = 'adsense-adsbygoogle'

export interface AdsByGoogleQueue extends Array<Record<string, unknown>> {
  pauseAdRequests?: number
  requestNonPersonalizedAds?: number
}

declare global {
  interface Window {
    adsbygoogle?: AdsByGoogleQueue
  }
}

let scriptLoadPromise: Promise<void> | null = null

function ensureAdsByGoogleQueue(): AdsByGoogleQueue {
  const queue = window.adsbygoogle || []
  window.adsbygoogle = queue
  return queue
}

/**
 * Deduplicated AdSense script loader and safe slot push helpers.
 * Callers must enforce live mode, consent, viewport, and article eligibility.
 */
export function useAdSense() {
  function pauseAdRequests() {
    if (!import.meta.client) {
      return
    }

    ensureAdsByGoogleQueue().pauseAdRequests = 1
  }

  function resumeAdRequests() {
    if (!import.meta.client) {
      return
    }

    ensureAdsByGoogleQueue().pauseAdRequests = 0
  }

  function isScriptPresent(): boolean {
    if (!import.meta.client) {
      return false
    }

    return Boolean(document.getElementById(ADSENSE_SCRIPT_ELEMENT_ID))
  }

  /**
   * Load adsbygoogle.js once per document. Sets pauseAdRequests before insert
   * so consent can be resolved before any slot push.
   */
  function loadScript(client: unknown): Promise<void> {
    if (!import.meta.client) {
      return Promise.resolve()
    }

    const normalizedClient = normalizeAdSenseClient(client)
    if (!normalizedClient.startsWith('ca-pub-')) {
      return Promise.reject(new Error('Invalid AdSense client id'))
    }

    if (isScriptPresent()) {
      return Promise.resolve()
    }

    if (scriptLoadPromise) {
      return scriptLoadPromise
    }

    pauseAdRequests()

    scriptLoadPromise = new Promise<void>((resolve, reject) => {
      const existing = document.getElementById(ADSENSE_SCRIPT_ELEMENT_ID)
      if (existing) {
        resolve()
        return
      }

      const script = document.createElement('script')
      script.id = ADSENSE_SCRIPT_ELEMENT_ID
      script.async = true
      script.crossOrigin = 'anonymous'
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(normalizedClient)}`

      script.addEventListener('load', () => {
        resolve()
      })

      script.addEventListener('error', () => {
        scriptLoadPromise = null
        script.remove()
        reject(new Error('AdSense script failed to load'))
      })

      document.head.appendChild(script)
    })

    return scriptLoadPromise
  }

  /**
   * Push exactly one ad for the next unfilled `ins.adsbygoogle` in the document.
   * Returns false when the element was already processed or push is unavailable.
   */
  function pushSlot(ins: HTMLElement | null | undefined): boolean {
    if (!import.meta.client || !ins) {
      return false
    }

    if (ins.dataset.adsbygoogleStatus) {
      return false
    }

    try {
      ensureAdsByGoogleQueue().push({})
      return true
    }
    catch {
      return false
    }
  }

  return {
    loadScript,
    pushSlot,
    pauseAdRequests,
    resumeAdRequests,
    isScriptPresent,
  }
}

/** Test seam: reset module-level script promise between Vitest cases. */
export function resetAdSenseScriptLoaderForTests() {
  scriptLoadPromise = null
}
