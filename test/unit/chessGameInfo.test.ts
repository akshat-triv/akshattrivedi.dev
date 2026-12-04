import { describe, expect, it } from 'vitest'
import {
  buildChessGameStatusModel,
  chessGameResultFromStatus,
  chessGameStatusKindFromView,
  pairSanHistory,
} from '../../app/utils/chessGameInfo'

describe('pairSanHistory', () => {
  it('pairs white and black SAN with full-move numbers', () => {
    expect(pairSanHistory(['e4', 'e5', 'Nf3'])).toEqual([
      { number: 1, white: 'e4', black: 'e5' },
      { number: 2, white: 'Nf3', black: null },
    ])
  })

  it('supports histories that begin on Black', () => {
    expect(pairSanHistory(['e5', 'Nf3', 'Nc6'], {
      startFullMove: 1,
      firstMoveBy: 'black',
    })).toEqual([
      { number: 1, white: null, black: 'e5' },
      { number: 2, white: 'Nf3', black: 'Nc6' },
    ])
  })

  it('returns an empty list for empty history', () => {
    expect(pairSanHistory([])).toEqual([])
  })
})

describe('chessGameStatusKindFromView', () => {
  it('maps active turns, check, terminal, and unavailable states', () => {
    expect(chessGameStatusKindFromView({
      valid: false,
      status: 'active',
      turn: 'black',
      isGameOver: false,
    })).toBe('unavailable')

    expect(chessGameStatusKindFromView({
      valid: true,
      status: 'active',
      turn: 'black',
      isGameOver: false,
    })).toBe('black-turn')

    expect(chessGameStatusKindFromView({
      valid: true,
      status: 'active',
      turn: 'white',
      isGameOver: false,
    })).toBe('white-turn')

    expect(chessGameStatusKindFromView({
      valid: true,
      status: 'check',
      turn: 'black',
      isGameOver: false,
    })).toBe('check')

    expect(chessGameStatusKindFromView({
      valid: true,
      status: 'checkmate',
      turn: 'black',
      isGameOver: true,
    })).toBe('terminal')
  })
})

describe('chessGameResultFromStatus', () => {
  it('derives wins and draws from terminal statuses', () => {
    expect(chessGameResultFromStatus('checkmate', 'black')).toBe('white-win')
    expect(chessGameResultFromStatus('checkmate', 'white')).toBe('black-win')
    expect(chessGameResultFromStatus('stalemate', 'black')).toBe('draw')
    expect(chessGameResultFromStatus('active', 'black')).toBeNull()
  })
})

describe('buildChessGameStatusModel', () => {
  it('returns unavailable when the game is disconnected', () => {
    expect(buildChessGameStatusModel({
      unavailable: true,
      unavailableMessage: 'Waiting for connection.',
    })).toEqual({
      kind: 'unavailable',
      turn: null,
      result: null,
      message: 'Waiting for connection.',
    })
  })

  it('prefers an explicit message for live board status', () => {
    const model = buildChessGameStatusModel({
      view: {
        valid: true,
        status: 'check',
        turn: 'black',
        isGameOver: false,
        error: null,
      },
      message: 'Black is in check — your move.',
    })

    expect(model).toEqual({
      kind: 'check',
      turn: 'black',
      result: null,
      message: 'Black is in check — your move.',
    })
  })
})
