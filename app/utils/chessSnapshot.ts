import type {
  ChessCumulativeStats,
  ChessGameResult,
  ChessGameSnapshot,
  ChessMoveRecord,
  ChessPiecePromotion,
  ChessSide,
  ChessSnapshotStatus,
} from '../types/chess'
import { CHESS_PROMOTIONS } from '../types/chess'
import { chessGameResultFromStatus } from './chessGameInfo'
import type { ChessGameEngine } from './chessGameEngine'

export interface BuildChessGameSnapshotOptions {
  id: string
  revision: number
  updatedAt?: string
}

export function buildChessGameSnapshot(
  engine: ChessGameEngine,
  options: BuildChessGameSnapshotOptions,
): ChessGameSnapshot {
  const view = engine.getView()
  if (!view.valid) {
    throw new Error(view.error ?? 'Cannot build snapshot from an invalid position')
  }

  const result = view.isGameOver
    ? chessGameResultFromStatus(view.status, view.turn)
    : null

  return {
    id: options.id,
    revision: options.revision,
    initialFen: view.initialFen,
    fen: view.fen,
    turn: view.turn,
    status: view.isGameOver ? 'completed' : 'active',
    result,
    moves: engine.getMoveRecords(),
    updatedAt: options.updatedAt ?? new Date().toISOString(),
  }
}

export function sanitizeChessGameSnapshot(value: unknown): ChessGameSnapshot | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const raw = value as Partial<ChessGameSnapshot>
  if (
    typeof raw.id !== 'string'
    || typeof raw.revision !== 'number'
    || typeof raw.initialFen !== 'string'
    || typeof raw.fen !== 'string'
    || (raw.turn !== 'white' && raw.turn !== 'black')
    || (raw.status !== 'active' && raw.status !== 'completed')
    || typeof raw.updatedAt !== 'string'
    || !Array.isArray(raw.moves)
  ) {
    return null
  }

  const moves: ChessMoveRecord[] = []
  for (const entry of raw.moves) {
    if (
      !entry
      || typeof entry !== 'object'
      || typeof entry.ply !== 'number'
      || typeof entry.san !== 'string'
      || typeof entry.from !== 'string'
      || typeof entry.to !== 'string'
    ) {
      return null
    }

    const promotion = normalizePromotion(
      'promotion' in entry ? entry.promotion : undefined,
    )
    if (
      'promotion' in entry
      && entry.promotion !== undefined
      && promotion === undefined
    ) {
      return null
    }

    moves.push({
      ply: entry.ply,
      san: entry.san,
      from: entry.from,
      to: entry.to,
      ...(promotion ? { promotion } : {}),
    })
  }

  return {
    id: raw.id,
    revision: raw.revision,
    initialFen: raw.initialFen,
    fen: raw.fen,
    turn: raw.turn,
    status: raw.status as ChessSnapshotStatus,
    result: normalizeResult(raw.result),
    moves,
    updatedAt: raw.updatedAt,
  }
}

export function sanitizeChessStats(value: unknown): ChessCumulativeStats | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const raw = value as Partial<ChessCumulativeStats>
  if (
    !isNonNegativeInt(raw.whiteWins)
    || !isNonNegativeInt(raw.blackWins)
    || !isNonNegativeInt(raw.draws)
  ) {
    return null
  }

  return {
    whiteWins: raw.whiteWins,
    blackWins: raw.blackWins,
    draws: raw.draws,
  }
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && Number.isInteger(value)
}

function normalizePromotion(value: unknown): ChessPiecePromotion | undefined {
  if (typeof value !== 'string') {
    return undefined
  }

  return (CHESS_PROMOTIONS as readonly string[]).includes(value)
    ? value as ChessPiecePromotion
    : undefined
}

function normalizeResult(value: unknown): ChessGameResult | null {
  if (value === 'white-win' || value === 'black-win' || value === 'draw') {
    return value
  }

  return null
}

export function snapshotSanHistory(snapshot: ChessGameSnapshot | null): string[] {
  return snapshot?.moves.map(move => move.san) ?? []
}

export function snapshotFirstMoveBy(snapshot: ChessGameSnapshot | null): ChessSide {
  if (!snapshot) {
    return 'white'
  }

  const parts = snapshot.initialFen.trim().split(/\s+/)
  return parts[1] === 'b' ? 'black' : 'white'
}

export function snapshotStartFullMove(snapshot: ChessGameSnapshot | null): number {
  if (!snapshot) {
    return 1
  }

  const parts = snapshot.initialFen.trim().split(/\s+/)
  const fullMove = Number.parseInt(parts[5] ?? '1', 10)
  return Number.isFinite(fullMove) && fullMove > 0 ? fullMove : 1
}
