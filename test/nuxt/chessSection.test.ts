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
      chessMode: 'mock',
    },
  })
})

describe('ChessSection', () => {
  it('renders interactive preview with status, history, scoreboard, and Chess.com link', async () => {
    const wrapper = await mountSuspended(ChessSection)
    const text = wrapper.text()
    const link = wrapper.get('[data-testid="chess-chesscom-link"]')
    const mainBoard = wrapper.get('[data-testid="chess-board-slot"] [data-testid="chess-board"]')

    expect(wrapper.find('[data-testid="chess-section"]').exists()).toBe(true)
    expect(wrapper.get('#chess-heading').text()).toBe(chessSection.heading)
    expect(text).toContain(chessSection.lede)
    expect(wrapper.get('[data-testid="chess-preview-notice"]').text())
      .toContain(chessSection.previewNotice)
    expect(mainBoard.attributes('aria-label')).toBe(chessSection.boardPlaceholderLabel)
    expect(mainBoard.attributes('data-fen-valid')).toBe('true')
    expect(mainBoard.attributes('data-interactive')).toBe('true')
    expect(wrapper.find('[data-testid="chess-board-slot"] [data-square="e4"] [data-piece="wp"]').exists())
      .toBe(true)
    expect(wrapper.find('[data-testid="chess-preview-controls"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="chess-info-fixtures"]').exists()).toBe(true)
    expect(wrapper.get('[data-testid="chess-status-message"]').text())
      .toContain('Your move')
    expect(wrapper.get('[data-testid="chess-scoreboard-sample-notice"]').text())
      .toBe(chessSection.resultsSampleNotice)
    expect(wrapper.get('[data-testid="chess-scoreboard-white"]').text()).toBe('3')
    expect(text).toContain(chessSection.chessComLede)
    expect(link.attributes('href')).toBe(chessSection.chessComUrl)
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener noreferrer')
    expect(link.text()).toContain(chessSection.chessComLabel)
  })

  it('selects a Black piece and applies a local preview move', async () => {
    const wrapper = await mountSuspended(ChessSection)

    await wrapper.get('[data-square="g8"]').trigger('click')
    expect(wrapper.get('[data-square="g8"]').attributes('data-selected')).toBe('true')
    expect(wrapper.get('[data-square="f6"]').attributes('data-legal')).toBe('true')

    await wrapper.get('[data-square="f6"]').trigger('click')
    expect(wrapper.find('[data-square="f6"] [data-piece="bn"]').exists()).toBe(true)
    // Predefined White reply (Bc4) returns the turn to Black in this fixture.
    expect(wrapper.get('[data-testid="chess-history-panel"]').text()).toContain('Nf6')
    expect(wrapper.get('[data-testid="chess-history-panel"]').text()).toContain('Bc4')
    expect(wrapper.get('[data-testid="chess-status-message"]').text())
      .toContain('Your move')
  })

  it('can review missing statistics without coercing them to zero', async () => {
    const wrapper = await mountSuspended(ChessSection)

    await wrapper.get('[data-info-fixture="stats-missing"]').trigger('click')
    expect(wrapper.get('[data-testid="chess-scoreboard"]').attributes('data-unavailable'))
      .toBe('true')
    expect(wrapper.get('[data-testid="chess-scoreboard-unavailable"]').text())
      .toBe(chessSection.resultsPlaceholder)
    expect(wrapper.get('[data-testid="chess-scoreboard-white"]').text()).toBe('—')
    expect(wrapper.get('[data-testid="chess-results-panel"]').text()).not.toMatch(/\b0\b/)
  })

  it('can override history with the long fixture for overflow review', async () => {
    const wrapper = await mountSuspended(ChessSection)

    await wrapper.get('[data-info-fixture="history-long"]').trigger('click')
    const history = wrapper.get('[data-testid="chess-history-list"]')
    expect(history.findAll('[data-move-number]').length).toBeGreaterThan(20)
    expect(history.text()).toContain('Bb5')
  })
})
