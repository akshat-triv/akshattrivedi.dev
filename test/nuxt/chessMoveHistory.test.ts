import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ChessMoveHistory from '../../app/components/chess/ChessMoveHistory.vue'
import { chessInfoHistoryFixtures } from '../../app/data/chessInfoFixtures'

describe('ChessMoveHistory', () => {
  it('shows an empty state for empty history', async () => {
    const fixture = chessInfoHistoryFixtures.empty
    const wrapper = await mountSuspended(ChessMoveHistory, {
      props: {
        moves: [...fixture.moves],
        emptyMessage: fixture.emptyMessage,
      },
    })

    expect(wrapper.get('[data-testid="chess-move-history"]').attributes('data-empty'))
      .toBe('true')
    expect(wrapper.get('[data-testid="chess-history-empty"]').text())
      .toBe(fixture.emptyMessage)
    expect(wrapper.find('[data-testid="chess-history-list"]').exists()).toBe(false)
  })

  it('numbers active and finished histories with SAN pairs', async () => {
    const wrapper = await mountSuspended(ChessMoveHistory, {
      props: {
        moves: [...chessInfoHistoryFixtures.activeShort.moves],
      },
    })

    const text = wrapper.get('[data-testid="chess-history-list"]').text()
    expect(text).toContain('1.')
    expect(text).toContain('e4')
    expect(text).toContain('e5')
    expect(text).toContain('3.')
    expect(text).toContain('Bc4')
  })

  it('renders long history without truncating move content', async () => {
    const moves = [...chessInfoHistoryFixtures.long.moves]
    const wrapper = await mountSuspended(ChessMoveHistory, {
      props: { moves },
    })

    const list = wrapper.get('[data-testid="chess-history-list"]')
    expect(list.element.tagName).toBe('OL')
    expect(wrapper.findAll('[data-move-number]').length).toBeGreaterThan(20)
    expect(list.text()).toContain(moves[0]!)
    expect(list.text()).toContain(moves.at(-1)!)
  })

  it('shows an ellipsis when history begins on Black', async () => {
    const fixture = chessInfoHistoryFixtures.startsBlack
    const wrapper = await mountSuspended(ChessMoveHistory, {
      props: {
        moves: [...fixture.moves],
        startFullMove: fixture.startFullMove,
        firstMoveBy: fixture.firstMoveBy,
      },
    })

    const firstRow = wrapper.get('[data-move-number="1"]')
    expect(firstRow.text()).toContain('…')
    expect(firstRow.text()).toContain('e5')
  })
})
