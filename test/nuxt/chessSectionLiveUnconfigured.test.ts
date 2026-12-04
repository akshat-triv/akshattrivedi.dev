import { describe, expect, it } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import ChessSection from '../../app/components/chess/ChessSection.vue'

mockNuxtImport('useRuntimeConfig', () => {
  return () => ({
    app: {
      baseURL: '/',
    },
    public: {
      siteUrl: 'https://akshattrivedi.dev',
      chessMode: 'live',
      chessApiBaseUrl: '',
      chessApiAnonKey: '',
      chessPollIntervalMs: 30_000,
    },
  })
})

describe('ChessSection in live mode without API config', () => {
  it('shows the section read-only without inventing scores or enabling writes', async () => {
    const wrapper = await mountSuspended(ChessSection)

    expect(wrapper.find('[data-testid="chess-section"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="chess-live-notice"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="chess-live-controls"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="chess-preview-notice"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="chess-scoreboard-sample-notice"]').exists()).toBe(false)
    expect(wrapper.get('[data-testid="chess-status-message"]').text())
      .toContain('Live chess API is not configured')
    expect(wrapper.get('[data-testid="chess-scoreboard"]').text())
      .toContain('Cumulative results are unavailable')

    const board = wrapper.get('[data-testid="chess-board-slot"] [data-testid="chess-board"]')
    expect(board.attributes('data-interactive')).toBe('false')
  })
})
