import { describe, expect, it } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import ChessSection from '../../app/components/chess/ChessSection.vue'
import { chessSection } from '../../app/data/chess'

mockNuxtImport('useRuntimeConfig', () => {
  return () => ({
    app: {
      baseURL: '/',
    },
    public: {
      siteUrl: 'https://akshattrivedi.dev',
      chessMode: 'live',
    },
  })
})

describe('ChessSection in live mode (pre-integration)', () => {
  it('hides mock fixtures, preview controls, and sample scores', async () => {
    const wrapper = await mountSuspended(ChessSection)

    expect(wrapper.find('[data-testid="chess-section"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="chess-preview-notice"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="chess-service-controls"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="chess-preview-controls"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="chess-info-fixtures"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="chess-announcer"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="chess-scoreboard-sample-notice"]').exists()).toBe(false)

    const board = wrapper.get('[data-testid="chess-board-slot"] [data-testid="chess-board"]')
    expect(board.attributes('data-interactive')).toBe('false')
    expect(wrapper.get('[data-testid="chess-status-message"]').text())
      .toContain(chessSection.statusPlaceholder)
  })
})
