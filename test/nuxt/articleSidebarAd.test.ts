import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import ArticleSidebarAd from '../../app/components/ads/ArticleSidebarAd.vue'

const runtimeConfigState = vi.hoisted(() => ({
  adsMode: 'mock' as 'disabled' | 'mock' | 'live',
  adsenseClient: '',
  adsenseSidebarSlot: '',
}))

mockNuxtImport('useRuntimeConfig', () => {
  return () => ({
    app: {
      baseURL: '/',
    },
    public: {
      siteUrl: 'https://akshattrivedi.dev',
      get adsMode() {
        return runtimeConfigState.adsMode
      },
      get adsenseClient() {
        return runtimeConfigState.adsenseClient
      },
      get adsenseSidebarSlot() {
        return runtimeConfigState.adsenseSidebarSlot
      },
    },
  })
})

describe('ArticleSidebarAd', () => {
  beforeEach(() => {
    runtimeConfigState.adsMode = 'mock'
    runtimeConfigState.adsenseClient = ''
    runtimeConfigState.adsenseSidebarSlot = ''
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1440,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders an accessible advertisement label and 300×600 mock unit on wide viewports', async () => {
    const wrapper = await mountSuspended(ArticleSidebarAd)

    const aside = wrapper.get('[data-testid="article-sidebar-ad"]')
    expect(aside.attributes('aria-label')).toBe('Advertisement')
    expect(aside.text()).toMatch(/advertisement/i)

    const mock = wrapper.get('[data-testid="article-sidebar-ad-mock"]')
    expect(mock.attributes('aria-hidden')).toBe('true')
    expect(mock.text()).toMatch(/300\s*×\s*600/)
  })

  it('does not render the rail on narrow viewports', async () => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1000,
    })

    const wrapper = await mountSuspended(ArticleSidebarAd)
    expect(wrapper.find('[data-testid="article-sidebar-ad"]').exists()).toBe(false)
  })
})
