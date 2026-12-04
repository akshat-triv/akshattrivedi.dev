import type { ChessLastMove, ChessSquareId } from '../utils/chessBoard'

export type ChessSide = 'white' | 'black'
export type ChessPiecePromotion = 'q' | 'r' | 'b' | 'n'

export type ChessGameStatus
  = | 'active'
    | 'check'
    | 'checkmate'
    | 'stalemate'
    | 'draw'
    | 'insufficient-material'
    | 'threefold-repetition'
    | 'fifty-move-rule'

export interface ChessMoveIntent {
  from: ChessSquareId
  to: ChessSquareId
  promotion?: ChessPiecePromotion
}

export interface ChessLegalDestination {
  to: ChessSquareId
  /** Representative SAN (queen promotion preferred when multiple). */
  san: string
  isCapture: boolean
  isPromotion: boolean
  promotions: ChessPiecePromotion[]
}

export interface ChessAppliedMove {
  from: ChessSquareId
  to: ChessSquareId
  san: string
  promotion?: ChessPiecePromotion
  isCapture: boolean
  isPromotion: boolean
  isEnPassant: boolean
  isCastle: boolean
}

export type ChessMoveResult
  = | { ok: true, move: ChessAppliedMove }
    | {
      ok: false
      reason:
        | 'invalid-position'
        | 'illegal-move'
        | 'wrong-side'
        | 'game-over'
        | 'promotion-required'
        | 'stale-position'
    }

export interface ChessGameView {
  fen: string
  initialFen: string
  turn: ChessSide
  status: ChessGameStatus
  inCheck: boolean
  isGameOver: boolean
  sanHistory: string[]
  lastMove: ChessLastMove | null
  valid: boolean
  error: string | null
}

export const CHESS_PROMOTIONS = ['q', 'r', 'b', 'n'] as const satisfies readonly ChessPiecePromotion[]
