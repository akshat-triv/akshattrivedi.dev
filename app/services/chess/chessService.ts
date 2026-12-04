import type {
  ChessCumulativeStats,
  ChessGameSnapshot,
  ChessServiceErrorCode,
  ChessServiceErrorOptions,
  SubmitBlackMove,
} from '../../types/chess'

export interface ChessService {
  getCurrentGame(): Promise<ChessGameSnapshot | null>
  getStats(): Promise<ChessCumulativeStats>
  submitBlackMove(move: SubmitBlackMove): Promise<ChessGameSnapshot>
}

export class ChessServiceError extends Error {
  readonly code: ChessServiceErrorCode
  readonly retryAfterMs?: number
  readonly snapshot?: ChessGameSnapshot | null

  constructor(options: ChessServiceErrorOptions) {
    super(options.message)
    this.name = 'ChessServiceError'
    this.code = options.code
    this.retryAfterMs = options.retryAfterMs
    this.snapshot = options.snapshot
  }
}

export function isChessServiceError(error: unknown): error is ChessServiceError {
  return error instanceof ChessServiceError
}

export function chessServiceErrorMessage(error: unknown): string {
  if (isChessServiceError(error)) {
    switch (error.code) {
      case 'stale-revision':
      case 'conflict':
        return 'The community already played, or this board is out of date. Refreshing…'
      case 'invalid-move':
        return 'That move was rejected. Refreshing the board…'
      case 'forbidden':
        if (error.snapshot?.status === 'completed') {
          return 'This community game is already finished.'
        }
        if (error.snapshot?.turn === 'white') {
          return 'Waiting for my next move.'
        }
        return 'Only Black moves can be submitted from this board.'
      case 'rate-limited':
        return error.retryAfterMs
          ? `Too many attempts. Try again in ${Math.ceil(error.retryAfterMs / 1000)}s.`
          : 'Too many attempts. Please wait and try again.'
      case 'timeout':
        return 'The request timed out. Refreshing the board before another try…'
      case 'unavailable':
        return 'The chess service is temporarily unavailable.'
      case 'no-game':
        return 'There is no active community game right now.'
      default:
        return error.message
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'Something went wrong talking to the chess service.'
}
