import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ChessPiece from '../../app/components/chess/ChessPiece.vue'
import ChessPieceFixture from '../../app/components/chess/ChessPieceFixture.vue'
import { chessSection } from '../../app/data/chess'
import {
  CHESS_PIECE_CODES,
  getChessPieceAssetPath,
  getChessPieceLabel,
  type ChessPieceCode,
} from '../../app/utils/chessPieces'

describe('ChessPiece', () => {
  it.each(CHESS_PIECE_CODES)('renders %s independently with src and accessible name', async (code: ChessPieceCode) => {
    const wrapper = await mountSuspended(ChessPiece, {
      props: { code },
    })

    const image = wrapper.get('[data-testid="chess-piece"]')

    expect(image.attributes('data-piece')).toBe(code)
    expect(image.attributes('src')).toBe(getChessPieceAssetPath(code))
    expect(image.attributes('alt')).toBe(getChessPieceLabel(code))
    expect(image.attributes('aria-hidden')).toBeUndefined()
  })

  it('supports decorative mode for board squares that own the label', async () => {
    const wrapper = await mountSuspended(ChessPiece, {
      props: {
        code: 'wp',
        decorative: true,
      },
    })

    const image = wrapper.get('[data-testid="chess-piece"]')

    expect(image.attributes('alt')).toBe('')
    expect(image.attributes('aria-hidden')).toBe('true')
  })
})

describe('ChessPieceFixture', () => {
  it('lists every piece code for independent visual review', async () => {
    const wrapper = await mountSuspended(ChessPieceFixture)
    const pieces = wrapper.findAll('[data-testid="chess-piece"]')

    expect(wrapper.get('[data-testid="chess-piece-fixture"]').text())
      .toContain(chessSection.pieceFixtureHeading)
    expect(pieces).toHaveLength(CHESS_PIECE_CODES.length)

    for (const code of CHESS_PIECE_CODES) {
      expect(wrapper.find(`[data-piece="${code}"]`).exists()).toBe(true)
    }
  })
})
