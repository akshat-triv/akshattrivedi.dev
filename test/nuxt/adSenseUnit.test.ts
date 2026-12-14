import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { nextTick } from 'vue'
import AdSenseUnit from '../../app/components/ads/AdSenseUnit.vue'
import {
  ADSENSE_SCRIPT_ELEMENT_ID,
  resetAdSenseScriptLoaderForTests,
} from '../../app/composables/useAdSense'

function stubScriptAppendWithoutNetwork() {
  vi.spyOn(document.head, 'appendChild').mockImplementation(function (
    this: HTMLElement,
    node: Node,
  ) {
    if (node instanceof HTMLScriptElement) {
      const src = node.src
      node.removeAttribute('src')
      const result = HTMLElement.prototype.appendChild.call(this, node)
      Object.defineProperty(node, 'src', {
        configurable: true,
        get: () => src,
      })
      queueMicrotask(() => {
        node.dispatchEvent(new Event('load'))
      })
      return result
    }

    return HTMLElement.prototype.appendChild.call(this, node)
  })
}

describe('AdSenseUnit', () => {
  beforeEach(() => {
    resetAdSenseScriptLoaderForTests()
    document.getElementById(ADSENSE_SCRIPT_ELEMENT_ID)?.remove()
    window.adsbygoogle = undefined
    stubScriptAppendWithoutNetwork()
  })

  afterEach(() => {
    resetAdSenseScriptLoaderForTests()
    document.getElementById(ADSENSE_SCRIPT_ELEMENT_ID)?.remove()
    vi.restoreAllMocks()
  })

  it('loads the AdSense script and pushes once when enabled', async () => {
    const wrapper = await mountSuspended(AdSenseUnit, {
      props: {
        client: 'ca-pub-8568794476723955',
        adSlot: '7389068560',
        enabled: true,
      },
    })

    await nextTick()
    await vi.waitFor(() => {
      expect(document.getElementById(ADSENSE_SCRIPT_ELEMENT_ID)).toBeTruthy()
      expect(window.adsbygoogle?.length).toBeGreaterThan(0)
    })

    const ins = wrapper.get('[data-testid="adsense-unit"]')
    expect(ins.attributes('data-ad-client')).toBe('ca-pub-8568794476723955')
    expect(ins.attributes('data-ad-slot')).toBe('7389068560')
    expect(ins.attributes('data-ad-format')).toBeUndefined()
  })

  it('does not load the script when disabled', async () => {
    await mountSuspended(AdSenseUnit, {
      props: {
        client: 'ca-pub-8568794476723955',
        adSlot: '7389068560',
        enabled: false,
      },
    })

    await nextTick()
    expect(document.getElementById(ADSENSE_SCRIPT_ELEMENT_ID)).toBeNull()
  })
})
