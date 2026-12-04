import { describe, expect, it } from 'vitest'
import { flushPromises } from '@vue/test-utils'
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

async function settleMockSession() {
  await flushPromises()
  await new Promise(resolve => setTimeout(resolve, 100))
  await flushPromises()
}

describe('ChessSection', () => {
  it('renders mock service preview with status, history, scoreboard, and Chess.com link', async () => {
    const wrapper = await mountSuspended(ChessSection)
    await settleMockSession()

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
    expect(wrapper.find('[data-testid="chess-service-controls"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="chess-preview-controls"]').exists()).toBe(true)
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

  it('loads the starting preview fixture by object key without throwing', async () => {
    const wrapper = await mountSuspended(ChessSection)
    await settleMockSession()

    await wrapper.get('[data-fixture-id="starting-black"]').trigger('click')
    await settleMockSession()

    const board = wrapper.get('[data-testid="chess-board-slot"] [data-testid="chess-board"]')
    expect(board.attributes('data-fen-valid')).toBe('true')
    expect(wrapper.find('[data-testid="chess-board-slot"] [data-square="e4"] [data-piece="wp"]').exists())
      .toBe(true)
    expect(wrapper.get('[data-testid="chess-status-message"]').text())
      .toContain('Your move')
    expect(wrapper.get('[data-fixture-id="starting-black"]').classes())
      .toContain('chess__fixture-button--active')
  })

  it('submits a Black move through the mock service and waits for White', async () => {
    const wrapper = await mountSuspended(ChessSection)
    await settleMockSession()

    await wrapper.get('[data-square="g8"]').trigger('click')
    expect(wrapper.get('[data-square="g8"]').attributes('data-selected')).toBe('true')
    expect(wrapper.get('[data-square="f6"]').attributes('data-legal')).toBe('true')

    await wrapper.get('[data-square="f6"]').trigger('click')
    await settleMockSession()

    expect(wrapper.find('[data-square="f6"] [data-piece="bn"]').exists()).toBe(true)
    expect(wrapper.get('[data-testid="chess-history-panel"]').text()).toContain('Nf6')
    // TEMP free-play: White auto-reply is off; after Black moves it is White's turn.
    expect(wrapper.get('[data-testid="chess-status-message"]').text())
      .toContain('Waiting for my next move')
    expect(wrapper.get('[data-testid="chess-board-slot"] [data-testid="chess-board"]')
      .attributes('data-disabled')).not.toBe('true')
  })

  it('can override history with the long fixture for overflow review', async () => {
    const wrapper = await mountSuspended(ChessSection)
    await settleMockSession()

    await wrapper.get('[data-info-fixture="history-long"]').trigger('click')
    const history = wrapper.get('[data-testid="chess-history-list"]')
    expect(history.findAll('[data-move-number]').length).toBeGreaterThan(20)
    expect(history.text()).toContain('Bb5')
  })

  it('exposes a polite screen-reader announcer for mock session updates', async () => {
    const wrapper = await mountSuspended(ChessSection)
    await settleMockSession()

    const announcer = wrapper.get('[data-testid="chess-announcer"]')
    expect(announcer.attributes('aria-live')).toBe('polite')
    expect(announcer.classes()).toContain('sr-only')
  })
})
