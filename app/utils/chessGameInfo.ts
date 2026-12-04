import type {
  ChessGameResult,
  ChessGameStatus,
  ChessGameStatusKind,
  ChessGameView,
  ChessMoveHistoryRow,
  ChessSide,
} from '../types/chess'

export interface PairSanHistoryOptions {
  /** Full-move number for the first SAN entry. Defaults to 1. */
  startFullMove?: number
  /** Side that played the first SAN entry. Defaults to white. */
  firstMoveBy?: ChessSide
}

/**
 * Pair a flat SAN list into numbered White/Black rows for move history UI.
 * Server-compatible: numbering follows chess full-move conventions.
 */
export function pairSanHistory(
  sanMoves: readonly string[],
  options: PairSanHistoryOptions = {},
): ChessMoveHistoryRow[] {
  const startFullMove = options.startFullMove ?? 1
  const firstMoveBy = options.firstMoveBy ?? 'white'
  const rows: ChessMoveHistoryRow[] = []

  let index = 0
  let moveNumber = startFullMove

  if (firstMoveBy === 'black' && sanMoves.length > 0) {
    rows.push({
      number: moveNumber,
      white: null,
      black: sanMoves[0] ?? null,
    })
    index = 1
    moveNumber += 1
  }

  while (index < sanMoves.length) {
    const white = sanMoves[index] ?? null
    const black = sanMoves[index + 1] ?? null
    rows.push({
      number: moveNumber,
      white,
      black,
    })
    index += 2
    moveNumber += 1
  }

  return rows
}

export function chessGameResultFromStatus(
  status: ChessGameStatus,
  turn: ChessSide,
): ChessGameResult | null {
  switch (status) {
    case 'checkmate':
      // Side to move cannot move — the other side won.
      return turn === 'black' ? 'white-win' : 'black-win'
    case 'stalemate':
    case 'threefold-repetition':
    case 'insufficient-material':
    case 'fifty-move-rule':
    case 'draw':
      return 'draw'
    default:
      return null
  }
}

export function chessGameStatusKindFromView(
  view: Pick<ChessGameView, 'valid' | 'status' | 'turn' | 'isGameOver'>,
): ChessGameStatusKind {
  if (!view.valid) {
    return 'unavailable'
  }

  if (view.isGameOver) {
    return 'terminal'
  }

  if (view.status === 'check') {
    return 'check'
  }

  return view.turn === 'white' ? 'white-turn' : 'black-turn'
}

export interface ChessGameStatusModel {
  kind: ChessGameStatusKind
  turn: ChessSide | null
  result: ChessGameResult | null
  message: string
}

/**
 * Build presentation props for ChessGameStatus from a local or fixture view.
 */
export function buildChessGameStatusModel(options: {
  unavailable?: boolean
  unavailableMessage?: string
  view?: Pick<ChessGameView, 'valid' | 'status' | 'turn' | 'isGameOver' | 'error'> | null
  message?: string | null
}): ChessGameStatusModel {
  if (options.unavailable || !options.view) {
    return {
      kind: 'unavailable',
      turn: null,
      result: null,
      message: options.unavailableMessage
        ?? 'Status will appear here once the game is connected.',
    }
  }

  const view = options.view
  if (!view.valid) {
    return {
      kind: 'unavailable',
      turn: null,
      result: null,
      message: options.message
        ?? view.error
        ?? 'This game position is unavailable.',
    }
  }

  const kind = chessGameStatusKindFromView(view)
  const result = kind === 'terminal'
    ? chessGameResultFromStatus(view.status, view.turn)
    : null

  return {
    kind,
    turn: view.turn,
    result,
    message: options.message ?? defaultStatusMessage(kind, view.turn, result),
  }
}

function defaultStatusMessage(
  kind: ChessGameStatusKind,
  turn: ChessSide,
  result: ChessGameResult | null,
): string {
  switch (kind) {
    case 'unavailable':
      return 'Status will appear here once the game is connected.'
    case 'white-turn':
      return 'Waiting for my next move.'
    case 'black-turn':
      return 'Your move (Black).'
    case 'check':
      return turn === 'black'
        ? 'Black is in check — your move.'
        : 'White is in check — waiting for my next move.'
    case 'terminal':
      if (result === 'white-win') {
        return 'Checkmate — White wins.'
      }
      if (result === 'black-win') {
        return 'Checkmate — Black wins.'
      }
      return 'Game over — draw.'
    default:
      return 'Game status unavailable.'
  }
}
