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
  it('renders the section shell with a FEN-backed board and Chess.com link', async () => {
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
    expect(wrapper.find('[data-testid="chess-board-slot"] [data-square="e4"] [data-piece="wp"]').exists())
      .toBe(true)
    expect(wrapper.find('[data-testid="chess-board-slot"] [data-square="c6"]').attributes('data-selected'))
      .toBe('true')
    expect(wrapper.find('[data-testid="chess-board-slot"] [data-square="f3"]').attributes('data-last-move'))
      .toBe('true')
    expect(wrapper.find('[data-testid="chess-position-fixture"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="chess-presentation-disabled"] [data-testid="chess-board"]')
      .attributes('data-disabled')).toBe('true')
    expect(wrapper.find('[data-testid="chess-position-starting"] [data-piece="wk"]').exists()).toBe(true)
    expect(
      wrapper.find('[data-testid="chess-position-invalid"] [data-testid="chess-piece"]').exists(),
    ).toBe(false)
    expect(wrapper.get('[data-testid="chess-status-panel"]').text())
      .toContain(chessSection.statusPlaceholder)
    expect(wrapper.get('[data-testid="chess-history-panel"]').text())
      .toContain(chessSection.historyPlaceholder)
    expect(wrapper.get('[data-testid="chess-results-panel"]').text())
      .toContain(chessSection.resultsPlaceholder)
    expect(text).not.toMatch(/\b0\s*[-–]\s*0\b/)
    expect(link.attributes('href')).toBe(chessSection.chessComUrl)
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener noreferrer')
    expect(link.text()).toContain(chessSection.chessComLabel)
  })
})
