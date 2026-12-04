import { describe, expect, it } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import IndexPage from '../../app/pages/index.vue'
import { chessSection } from '../../app/data/chess'

mockNuxtImport('useRuntimeConfig', () => {
  return () => ({
    app: {
      baseURL: '/',
    },
    public: {
      siteUrl: 'https://akshattrivedi.dev',
      chessMode: 'mock',
    },
  })
})

describe('homepage with chess preview enabled', () => {
  it('places Your Move between Journey and Contact and labels the preview', async () => {
    const wrapper = await mountSuspended(IndexPage)
    const text = wrapper.text()

    const journeyIndex = text.indexOf('Professional Journey')
    const chessIndex = text.indexOf(chessSection.heading)
    const contactIndex = text.indexOf('Contact / Connect')

    expect(journeyIndex).toBeGreaterThanOrEqual(0)
    expect(chessIndex).toBeGreaterThan(journeyIndex)
    expect(contactIndex).toBeGreaterThan(chessIndex)
    expect(wrapper.find('[data-testid="chess-section"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="chess-preview-notice"]').text())
      .toContain(chessSection.previewNotice)
  })
})
