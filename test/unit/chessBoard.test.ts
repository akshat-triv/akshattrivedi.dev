import { describe, expect, it } from 'vitest'
import {
  createBlackFacingSquares,
  isChessSquareId,
  isLightSquare,
} from '../../app/utils/chessBoard'

describe('chessBoard geometry', () => {
  const squares = createBlackFacingSquares()

  it('builds 64 unique algebraic square ids', () => {
    expect(squares).toHaveLength(64)
    expect(new Set(squares.map(square => square.id)).size).toBe(64)
  })

  it('orders Black-facing squares with h1 top-left and a8 bottom-right', () => {
    expect(squares[0]?.id).toBe('h1')
    expect(squares[7]?.id).toBe('a1')
    expect(squares[56]?.id).toBe('h8')
    expect(squares[63]?.id).toBe('a8')
  })

  it('marks h1 and a8 as light squares', () => {
    expect(isLightSquare('h', 1)).toBe(true)
    expect(isLightSquare('a', 8)).toBe(true)
    expect(isLightSquare('a', 1)).toBe(false)
    expect(squares[0]?.tone).toBe('light')
    expect(squares[63]?.tone).toBe('light')
  })

  it('places rank labels on the left edge and file labels on the bottom edge', () => {
    const h1 = squares.find(square => square.id === 'h1')
    const a8 = squares.find(square => square.id === 'a8')
    const e4 = squares.find(square => square.id === 'e4')

    expect(h1).toMatchObject({
      rankLabel: 1,
      fileLabel: null,
    })
    expect(a8).toMatchObject({
      rankLabel: null,
      fileLabel: 'a',
    })
    expect(e4).toMatchObject({
      rankLabel: null,
      fileLabel: null,
    })
  })

  it('alternates tones across adjacent squares', () => {
    for (let index = 0; index < squares.length; index += 1) {
      const square = squares[index]!
      const nextInRank = index % 8 === 7 ? null : squares[index + 1]
      const nextInFile = index >= 56 ? null : squares[index + 8]

      if (nextInRank) {
        expect(nextInRank.tone).not.toBe(square.tone)
      }

      if (nextInFile) {
        expect(nextInFile.tone).not.toBe(square.tone)
      }
    }
  })

  it('validates algebraic square ids', () => {
    expect(isChessSquareId('e4')).toBe(true)
    expect(isChessSquareId('a1')).toBe(true)
    expect(isChessSquareId('h8')).toBe(true)
    expect(isChessSquareId('e9')).toBe(false)
    expect(isChessSquareId('i4')).toBe(false)
    expect(isChessSquareId('')).toBe(false)
  })
})
