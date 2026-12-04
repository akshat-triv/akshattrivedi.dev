import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ChessBoard from '../../app/components/chess/ChessBoard.vue'
import { chessSection } from '../../app/data/chess'

describe('ChessBoard', () => {
  it('renders a Black-facing empty board with stable square ids and coordinates', async () => {
    const wrapper = await mountSuspended(ChessBoard, {
      props: {
        label: chessSection.boardPlaceholderLabel,
      },
    })

    const board = wrapper.get('[data-testid="chess-board"]')
    const cells = wrapper.findAll('[data-square]')

    expect(board.attributes('role')).toBe('grid')
    expect(board.attributes('aria-label')).toBe(chessSection.boardPlaceholderLabel)
    expect(cells).toHaveLength(64)

    expect(cells[0]!.attributes('data-square')).toBe('h1')
    expect(cells[0]!.attributes('data-tone')).toBe('light')
    expect(cells[63]!.attributes('data-square')).toBe('a8')
    expect(cells[63]!.attributes('data-tone')).toBe('light')

    expect(wrapper.text()).toContain('1')
    expect(wrapper.text()).toContain('8')
    expect(wrapper.text()).toContain('h')
    expect(wrapper.text()).toContain('a')
    expect(wrapper.find('.chess-board__square--light').exists()).toBe(true)
    expect(wrapper.find('.chess-board__square--dark').exists()).toBe(true)
  })
})
