import { describe, expect, it } from 'vitest'
import {
  sanitizeChessGameSnapshot,
  sanitizeChessStats,
} from '../../app/utils/chessSnapshot'

describe('sanitizeChessGameSnapshot', () => {
  it('accepts a valid remote snapshot', () => {
    const snapshot = sanitizeChessGameSnapshot({
      id: '7',
      revision: 1,
      initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
      turn: 'black',
      status: 'active',
      result: null,
      moves: [{ ply: 1, san: 'e4', from: 'e2', to: 'e4' }],
      updatedAt: '2026-12-04T00:00:00.000Z',
    })

    expect(snapshot?.id).toBe('7')
    expect(snapshot?.moves).toHaveLength(1)
  })

  it('rejects invalid promotions and shapes', () => {
    expect(sanitizeChessGameSnapshot(null)).toBeNull()
    expect(sanitizeChessGameSnapshot({
      id: '7',
      revision: 1,
      initialFen: 'x',
      fen: 'x',
      turn: 'black',
      status: 'active',
      result: null,
      moves: [{ ply: 1, san: 'e8=Q', from: 'e7', to: 'e8', promotion: 'x' }],
      updatedAt: '2026-12-04T00:00:00.000Z',
    })).toBeNull()
  })
})

describe('sanitizeChessStats', () => {
  it('accepts non-negative integer counts', () => {
    expect(sanitizeChessStats({
      whiteWins: 3,
      blackWins: 1,
      draws: 2,
    })).toEqual({
      whiteWins: 3,
      blackWins: 1,
      draws: 2,
    })
  })

  it('rejects missing or invalid values instead of inventing zeros', () => {
    expect(sanitizeChessStats(null)).toBeNull()
    expect(sanitizeChessStats({ whiteWins: 1, blackWins: 0 })).toBeNull()
    expect(sanitizeChessStats({
      whiteWins: 1.5,
      blackWins: 0,
      draws: 0,
    })).toBeNull()
    expect(sanitizeChessStats({
      whiteWins: -1,
      blackWins: 0,
      draws: 0,
    })).toBeNull()
  })
})
