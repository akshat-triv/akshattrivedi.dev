import { Chess, validateFen, type Piece } from 'chess.js'
import { markRaw } from 'vue'
import type { ChessSquareId } from '~/utils/chessBoard'
import type { ChessPieceCode } from '~/utils/chessPieces'

export interface ChessPositionSnapshot {
  fen: string
  pieces: Partial<Record<ChessSquareId, ChessPieceCode>>
  valid: boolean
  error: string | null
}

const EMPTY_SNAPSHOT: ChessPositionSnapshot = {
  fen: '',
  pieces: {},
  valid: false,
  error: null,
}

export function pieceToCode(piece: Piece): ChessPieceCode {
  return `${piece.color}${piece.type}` as ChessPieceCode
}

/**
 * Builds a plain piece map from a FEN via chess.js.
 * Invalid or empty input yields an empty board (no custom FEN parsing).
 */
export function createPositionSnapshot(
  fen: string | null | undefined,
): ChessPositionSnapshot {
  const trimmed = fen?.trim() ?? ''
  if (!trimmed) {
    return { ...EMPTY_SNAPSHOT }
  }

  const validation = validateFen(trimmed)
  if (!validation.ok) {
    return {
      fen: trimmed,
      pieces: {},
      valid: false,
      error: validation.error ?? 'Invalid FEN',
    }
  }

  try {
    // Keep the engine instance out of deep Vue reactivity; only publish a plain snapshot.
    const chess = markRaw(new Chess(trimmed))
    const pieces: Partial<Record<ChessSquareId, ChessPieceCode>> = {}

    for (const row of chess.board()) {
      for (const cell of row) {
        if (!cell) {
          continue
        }

        pieces[cell.square as ChessSquareId] = pieceToCode(cell)
      }
    }

    return {
      fen: chess.fen(),
      pieces,
      valid: true,
      error: null,
    }
  }
  catch (error) {
    return {
      fen: trimmed,
      pieces: {},
      valid: false,
      error: error instanceof Error ? error.message : 'Invalid chess position',
    }
  }
}
