import { describe, expect, it } from 'vitest'
import { defineComponent, nextTick } from 'vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import {
  useChessGame,
  type UseChessGameReturn,
} from '../../app/composables/useChessGame'
import {
  CHESS_PREVIEW_MIDGAME_BLACK_FEN,
  chessPreviewFixtures,
} from '../../app/data/chessPreviewFixtures'

const MIDGAME_BLACK = CHESS_PREVIEW_MIDGAME_BLACK_FEN

async function mountGame(
  options: Parameters<typeof useChessGame>[0] = {},
): Promise<UseChessGameReturn> {
  const state: { api?: UseChessGameReturn } = {}

  const Wrapper = defineComponent({
    setup() {
      state.api = useChessGame({
        initialFen: MIDGAME_BLACK,
        playableSide: 'black',
        autoReplyWhite: false,
        ...options,
      })
      return () => null
    },
  })

  await mountSuspended(Wrapper)
  if (!state.api) {
    throw new Error('useChessGame did not initialize')
  }

  return state.api
}

describe('useChessGame', () => {
  it('derives board view, turn, and status without UI', async () => {
    const game = await mountGame()

    expect(game.view.value.valid).toBe(true)
    expect(game.view.value.turn).toBe('black')
    expect(game.view.value.status).toBe('active')
    expect(game.position.value.pieces.c6).toBe('bn')
    expect(game.previewMessage.value).toContain('Your move')
  })

  it('selects only Black pieces and highlights chess.js destinations', async () => {
    const game = await mountGame()

    game.activateSquare('f3')
    expect(game.selectedSquare.value).toBeNull()

    game.activateSquare('c6')
    expect(game.selectedSquare.value).toBe('c6')
    expect(game.legalTargetSquares().sort()).toEqual(
      ['a5', 'b4', 'b8', 'd4', 'e7'].sort(),
    )

    game.cancelSelection()
    expect(game.selectedSquare.value).toBeNull()
    expect(game.legalTargets.value).toEqual([])
  })

  it('applies click moves through the shared intent pipeline', async () => {
    const game = await mountGame()

    game.activateSquare('g8')
    game.activateSquare('f6')

    expect(game.view.value.sanHistory.at(-1)).toBe('Nf6')
    expect(game.view.value.turn).toBe('white')
    expect(game.lastMove.value).toEqual({ from: 'g8', to: 'f6' })
    expect(game.selectedSquare.value).toBeNull()
    expect(game.previewMessage.value).toContain('Waiting for my next move')
  })

  it('opens a pending promotion instead of auto-promoting', async () => {
    const game = await mountGame({
      ...chessPreviewFixtures.promotion.options,
      autoReplyWhite: false,
    })

    game.activateSquare('c2')
    game.activateSquare('c1')

    expect(game.pendingPromotion.value).toEqual({
      from: 'c2',
      to: 'c1',
      fen: expect.any(String),
    })
    expect(game.view.value.fen).toContain('2p5')

    const confirmed = game.confirmPromotion('q')
    expect(confirmed.ok).toBe(true)
    expect(game.position.value.pieces.c1).toBe('bq')
    expect(game.pendingPromotion.value).toBeNull()
  })

  it('applies predefined White replies after Black moves in preview', async () => {
    const game = await mountGame({
      ...chessPreviewFixtures.startingBlack.options,
      autoReplyWhite: true,
    })

    game.activateSquare('e7')
    game.activateSquare('e5')
    await nextTick()

    expect(game.view.value.sanHistory).toEqual(['e4', 'e5', 'Nf3'])
    expect(game.view.value.turn).toBe('black')
  })

  it('rejects input when the game is over', async () => {
    const game = await mountGame({
      ...chessPreviewFixtures.checkmate.options,
      autoReplyWhite: false,
    })

    expect(game.view.value.status).toBe('checkmate')
    game.activateSquare('h8')
    expect(game.selectedSquare.value).toBeNull()
    expect(game.submitMoveIntent({ from: 'h8', to: 'h7' }).ok).toBe(false)
  })
})
