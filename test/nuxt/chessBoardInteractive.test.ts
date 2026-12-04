import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ChessBoard from '../../app/components/chess/ChessBoard.vue'
import { chessPreviewFixtures } from '../../app/data/chessPreviewFixtures'

describe('ChessBoard interactive', () => {
  it('emits activate from click handlers and cancel from Escape', async () => {
    const wrapper = await mountSuspended(ChessBoard, {
      props: {
        fen: chessPreviewFixtures.midgameBlack.options.initialFen,
        interactive: true,
        selectedSquare: 'c6',
        legalTargets: ['a5', 'b4', 'b8', 'd4', 'e7'],
        focusedSquare: 'c6',
      },
    })

    await wrapper.get('[data-square="a5"]').trigger('click')
    expect(wrapper.emitted('activate')?.[0]).toEqual(['a5'])

    await wrapper.get('[data-square="c6"]').trigger('keydown', { key: 'Escape' })
    expect(wrapper.emitted('cancel')?.length).toBeGreaterThan(0)

    await wrapper.get('[data-square="c6"]').trigger('keydown', { key: 'ArrowRight' })
    // Visual right from c6 is toward the a-file → b6
    expect(wrapper.emitted('update:focusedSquare')?.at(-1)).toEqual(['b6'])
  })

  it('emits move-intent after an active drag drop', async () => {
    const wrapper = await mountSuspended(ChessBoard, {
      props: {
        fen: chessPreviewFixtures.midgameBlack.options.initialFen,
        interactive: true,
        selectedSquare: 'c6',
        legalTargets: ['a5', 'b4', 'b8', 'd4', 'e7'],
      },
      attachTo: document.body,
    })

    const board = wrapper.get('[data-testid="chess-board"]').element as HTMLElement
    // happy-dom often reports zero layout; stub an 8×8 board for hit testing.
    board.getBoundingClientRect = () => ({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      bottom: 320,
      right: 320,
      width: 320,
      height: 320,
      toJSON: () => ({}),
    })

    const from = wrapper.get('[data-square="c6"]')
    // Black-facing: a5 is column 7 (a), row 4 (rank 5) → center ~ (300, 180)
    const dropX = 300
    const dropY = 180

    await from.trigger('pointerdown', {
      button: 0,
      pointerId: 1,
      clientX: 100,
      clientY: 100,
    })
    await from.trigger('pointermove', {
      pointerId: 1,
      clientX: 120,
      clientY: 120,
    })
    await from.trigger('pointerup', {
      pointerId: 1,
      clientX: dropX,
      clientY: dropY,
    })

    const intents = wrapper.emitted('move-intent')
    expect(intents?.[0]?.[0]).toEqual({ from: 'c6', to: 'a5' })
  })
})
