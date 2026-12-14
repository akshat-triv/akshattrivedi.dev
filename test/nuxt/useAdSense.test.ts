import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ADSENSE_SCRIPT_ELEMENT_ID,
  resetAdSenseScriptLoaderForTests,
  useAdSense,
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
      return result
    }

    return HTMLElement.prototype.appendChild.call(this, node)
  })
}

describe('useAdSense', () => {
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

  it('pauses ad requests before loading and deduplicates the script element', async () => {
    const { loadScript, pauseAdRequests, isScriptPresent } = useAdSense()

    pauseAdRequests()
    expect(window.adsbygoogle?.pauseAdRequests).toBe(1)

    const first = loadScript('ca-pub-8568794476723955')
    const second = loadScript('ca-pub-8568794476723955')

    const script = document.getElementById(ADSENSE_SCRIPT_ELEMENT_ID) as HTMLScriptElement | null
    expect(script).toBeTruthy()
    expect(script?.src).toContain('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js')
    expect(script?.src).toContain('client=ca-pub-8568794476723955')
    expect(document.querySelectorAll(`#${ADSENSE_SCRIPT_ELEMENT_ID}`)).toHaveLength(1)
    expect(window.adsbygoogle?.pauseAdRequests).toBe(1)

    script?.dispatchEvent(new Event('load'))
    await Promise.all([first, second])

    expect(isScriptPresent()).toBe(true)
  })

  it('pushes a slot only once for an unfilled ins element', () => {
    const { pushSlot } = useAdSense()
    const ins = document.createElement('ins')
    document.body.appendChild(ins)

    expect(pushSlot(ins)).toBe(true)
    expect(window.adsbygoogle).toHaveLength(1)

    ins.dataset.adsbygoogleStatus = 'done'
    expect(pushSlot(ins)).toBe(false)
    expect(window.adsbygoogle).toHaveLength(1)
  })

  it('rejects invalid client ids without inserting a script', async () => {
    const { loadScript } = useAdSense()
    await expect(loadScript('pub-123')).rejects.toThrow(/invalid adsense client/i)
    expect(document.getElementById(ADSENSE_SCRIPT_ELEMENT_ID)).toBeNull()
  })
})
