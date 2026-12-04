import { describe, expect, it } from 'vitest'
import { chessFenFixtures } from '../../app/data/chessFixtures'
import { createPositionSnapshot, pieceToCode } from '../../app/utils/chessPosition'

describe('chessPosition', () => {
  it('maps chess.js pieces to asset codes', () => {
    expect(pieceToCode({ color: 'w', type: 'k' })).toBe('wk')
    expect(pieceToCode({ color: 'b', type: 'n' })).toBe('bn')
  })

  it('renders the starting position from chess.js board()', () => {
    const snapshot = createPositionSnapshot(chessFenFixtures.starting)

    expect(snapshot.valid).toBe(true)
    expect(snapshot.error).toBeNull()
    expect(snapshot.pieces.a1).toBe('wr')
    expect(snapshot.pieces.e1).toBe('wk')
    expect(snapshot.pieces.e8).toBe('bk')
    expect(snapshot.pieces.a8).toBe('br')
    expect(snapshot.pieces.e2).toBe('wp')
    expect(snapshot.pieces.e7).toBe('bp')
    expect(Object.keys(snapshot.pieces)).toHaveLength(32)
  })

  it('renders a mid-game fixture with correct piece placement', () => {
    const snapshot = createPositionSnapshot(chessFenFixtures.midgame)

    expect(snapshot.valid).toBe(true)
    expect(snapshot.pieces.e4).toBe('wp')
    expect(snapshot.pieces.e5).toBe('bp')
    expect(snapshot.pieces.f3).toBe('wn')
    expect(snapshot.pieces.c6).toBe('bn')
    expect(snapshot.pieces.e2).toBeUndefined()
    expect(snapshot.pieces.g1).toBeUndefined()
    expect(snapshot.pieces.b8).toBeUndefined()
  })

  it('falls back to an empty board for invalid FEN', () => {
    const snapshot = createPositionSnapshot(chessFenFixtures.invalid)

    expect(snapshot.valid).toBe(false)
    expect(snapshot.error).toBeTruthy()
    expect(snapshot.pieces).toEqual({})
  })

  it('treats empty FEN as an empty board', () => {
    expect(createPositionSnapshot(null)).toMatchObject({
      valid: false,
      pieces: {},
      fen: '',
    })
    expect(createPositionSnapshot('   ')).toMatchObject({
      valid: false,
      pieces: {},
    })
  })
})
