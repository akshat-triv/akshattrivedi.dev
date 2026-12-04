import { describe, expect, it } from 'vitest'
import { Chess, DEFAULT_POSITION } from 'chess.js'
import {
  ChessGameEngine,
  legalDestinationsFromMoves,
} from '../../app/utils/chessGameEngine'
import { chessFenFixtures } from '../../app/data/chessFixtures'

import { CHESS_PREVIEW_MIDGAME_BLACK_FEN } from '../../app/data/chessPreviewFixtures'

/** Italian after 1.e4 e5 2.Nf3 Nc6 3.Bc4 — Black to move. */
const MIDGAME_BLACK_TO_MOVE = CHESS_PREVIEW_MIDGAME_BLACK_FEN

describe('legalDestinationsFromMoves', () => {
  it('deduplicates promotion destinations and lists all promotion pieces', () => {
    const chess = new Chess('8/P7/8/8/8/8/8/4K2k w - - 0 1')
    const moves = chess.moves({ square: 'a7', verbose: true })
    const destinations = legalDestinationsFromMoves(moves)

    expect(destinations).toHaveLength(1)
    expect(destinations[0]!.to).toBe('a8')
    expect(destinations[0]!.isPromotion).toBe(true)
    expect(destinations[0]!.promotions).toEqual(['q', 'r', 'b', 'n'])
  })
})

describe('ChessGameEngine', () => {
  it('publishes starting-position view, turn, and empty history', () => {
    const engine = new ChessGameEngine()
    const view = engine.getView()

    expect(view.valid).toBe(true)
    expect(view.fen).toBe(DEFAULT_POSITION)
    expect(view.turn).toBe('white')
    expect(view.status).toBe('active')
    expect(view.inCheck).toBe(false)
    expect(view.isGameOver).toBe(false)
    expect(view.sanHistory).toEqual([])
    expect(view.lastMove).toBeNull()
    expect(engine.getPositionSnapshot().pieces.e1).toBe('wk')
  })

  it('replays complete SAN history for threefold-capable positions', () => {
    const history = [
      'Nf3', 'Nf6', 'Ng1', 'Ng8',
      'Nf3', 'Nf6', 'Ng1', 'Ng8',
      'Nf3', 'Nf6', 'Ng1', 'Ng8',
    ]
    const engine = new ChessGameEngine({ history })
    const view = engine.getView()

    expect(view.valid).toBe(true)
    expect(view.status).toBe('threefold-repetition')
    expect(view.isGameOver).toBe(true)
    expect(view.sanHistory).toHaveLength(12)
  })

  it('rejects inconsistent history against the initial FEN', () => {
    const engine = new ChessGameEngine({
      initialFen: chessFenFixtures.midgame,
      history: ['e4'],
    })

    expect(engine.getView().valid).toBe(false)
    expect(engine.getView().error).toBeTruthy()
  })

  it('returns legal destinations for a selected square from chess.js', () => {
    const engine = new ChessGameEngine({
      initialFen: MIDGAME_BLACK_TO_MOVE,
    })

    const destinations = engine.legalDestinations('c6')
    const squares = destinations.map(destination => destination.to).sort()

    // Own pawns block a7/e5; queen occupies d8.
    expect(squares).toEqual(['a5', 'b4', 'b8', 'd4', 'e7'].sort())
    expect(destinations.every(destination => !destination.isPromotion)).toBe(true)
  })

  it('applies legal moves and rejects illegal, wrong-side, and terminal input', () => {
    const engine = new ChessGameEngine({
      initialFen: MIDGAME_BLACK_TO_MOVE,
    })

    const applied = engine.applyMove({ from: 'g8', to: 'f6' }, { onlySide: 'black' })
    expect(applied).toEqual(expect.objectContaining({ ok: true }))
    expect(engine.getView().turn).toBe('white')
    expect(engine.getView().lastMove).toEqual({ from: 'g8', to: 'f6' })
    expect(engine.getView().sanHistory.at(-1)).toBe('Nf6')

    expect(engine.applyMove({ from: 'g1', to: 'e2' }, { onlySide: 'black' }))
      .toEqual({ ok: false, reason: 'wrong-side' })
    expect(engine.applyMove({ from: 'b8', to: 'a6' }))
      .toEqual({ ok: false, reason: 'illegal-move' })
  })

  it('requires an explicit promotion piece and never auto-promotes', () => {
    const engine = new ChessGameEngine({
      initialFen: '8/P7/8/8/8/8/8/4K2k w - - 0 1',
    })

    expect(engine.applyMove({ from: 'a7', to: 'a8' }))
      .toEqual({ ok: false, reason: 'promotion-required' })
    expect(engine.getView().fen).toContain('8/P7/8/8/8/8/8/4K2k')

    const promoted = engine.applyMove({ from: 'a7', to: 'a8', promotion: 'q' })
    expect(promoted.ok).toBe(true)
    if (promoted.ok) {
      expect(promoted.move.isPromotion).toBe(true)
      expect(promoted.move.promotion).toBe('q')
    }
    expect(engine.getPositionSnapshot().pieces.a8).toBe('wq')
  })

  it('supports castling and en passant through chess.js', () => {
    const castle = new ChessGameEngine({
      initialFen: 'r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1',
    })
    const castled = castle.applyMove({ from: 'e8', to: 'g8' }, { onlySide: 'black' })
    expect(castled.ok).toBe(true)
    if (castled.ok) {
      expect(castled.move.isCastle).toBe(true)
      expect(castled.move.san).toBe('O-O')
    }

    const ep = new ChessGameEngine({
      initialFen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2',
    })
    const captured = ep.applyMove({ from: 'e5', to: 'd6' })
    expect(captured.ok).toBe(true)
    if (captured.ok) {
      expect(captured.move.isEnPassant).toBe(true)
      expect(captured.move.isCapture).toBe(true)
    }
    expect(ep.getPositionSnapshot().pieces.d5).toBeUndefined()
    expect(ep.getPositionSnapshot().pieces.d6).toBe('wp')
  })

  it('reports checkmate and stalemate statuses', () => {
    const mate = new ChessGameEngine({
      initialFen: '7k/6Q1/6K1/8/8/8/8/8 b - - 0 1',
    })
    expect(mate.getView().status).toBe('checkmate')
    expect(mate.getView().isGameOver).toBe(true)
    expect(mate.applyMove({ from: 'h8', to: 'h7' }))
      .toEqual({ ok: false, reason: 'game-over' })

    const stalemate = new ChessGameEngine({
      initialFen: '7k/5P2/6K1/8/8/8/8/8 b - - 0 1',
    })
    expect(stalemate.getView().status).toBe('stalemate')
    expect(stalemate.getView().isGameOver).toBe(true)
  })
})
