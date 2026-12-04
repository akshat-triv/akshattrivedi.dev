import type {
  ChessCumulativeStats,
  ChessGameSnapshot,
  ChessMoveIntent,
  ChessPiecePromotion,
  SubmitBlackMove,
} from '../../types/chess'
import {
  CHESS_PREVIEW_MIDGAME_BLACK_FEN,
  chessPreviewWhiteReplies,
} from '../../data/chessPreviewFixtures'
import {
  ChessServiceError,
  type ChessService,
} from './chessService'
import {
  createChessGameEngine,
  type ChessGameEngine,
} from '../../utils/chessGameEngine'
import { buildChessGameSnapshot } from '../../utils/chessSnapshot'
import { isChessSquareId } from '../../utils/chessBoard'

export type MockChessFailure
  = | { type: 'stale-revision' }
    | { type: 'invalid-move' }
    | { type: 'forbidden' }
    | { type: 'rate-limited', retryAfterMs?: number }
    | { type: 'timeout' }
    | { type: 'unavailable' }
    | { type: 'game-null' }
    | { type: 'stats-unavailable' }
    | { type: 'conflict' }

export interface MockChessServiceOptions {
  gameId?: string
  initialFen?: string
  history?: readonly string[]
  /** `null` simulates unavailable statistics. */
  stats?: ChessCumulativeStats | null
  latencyMs?: number
  autoReplyWhite?: boolean
  autoReplyDelayMs?: number
  whiteReplies?: Record<string, string>
  /** When true, accept moves for whichever side is to play (local free-play testing). */
  allowEitherSide?: boolean
  /** When false, getCurrentGame returns null until reset with a game. */
  hasGame?: boolean
}

export interface MockChessService extends ChessService {
  queueFailure(failure: MockChessFailure): void
  reset(options?: Partial<MockChessServiceOptions>): void
  peekGame(): ChessGameSnapshot | null
  getRevision(): number
  setStats(stats: ChessCumulativeStats | null): void
  applyWhiteSan(san: string): ChessGameSnapshot
  /** Flush a pending auto White reply immediately (tests). */
  flushWhiteReply(): Promise<ChessGameSnapshot | null>
}

const DEFAULT_STATS: ChessCumulativeStats = {
  whiteWins: 3,
  blackWins: 1,
  draws: 2,
}

function delay(ms: number): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve()
  }

  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function cloneStats(stats: ChessCumulativeStats): ChessCumulativeStats {
  return {
    whiteWins: stats.whiteWins,
    blackWins: stats.blackWins,
    draws: stats.draws,
  }
}

/**
 * Deterministic in-memory chess service for mock mode.
 * Simulates latency, revision checks, idempotency, and optional White replies.
 */
export function createMockChessService(
  options: MockChessServiceOptions = {},
): MockChessService {
  let gameId = options.gameId ?? 'mock-game-1'
  let revision = 1
  let latencyMs = options.latencyMs ?? 0
  let autoReplyWhite = options.autoReplyWhite ?? true
  let autoReplyDelayMs = options.autoReplyDelayMs ?? 120
  let whiteReplies = options.whiteReplies ?? chessPreviewWhiteReplies
  let allowEitherSide = options.allowEitherSide ?? false
  let hasGame = options.hasGame ?? true
  let stats: ChessCumulativeStats | null = options.stats === undefined
    ? cloneStats(DEFAULT_STATS)
    : options.stats === null
      ? null
      : cloneStats(options.stats)
  let statsRecordedForGame = false

  let engine: ChessGameEngine = createChessGameEngine({
    initialFen: options.initialFen ?? CHESS_PREVIEW_MIDGAME_BLACK_FEN,
    history: options.history,
  })

  const pendingFailures: MockChessFailure[] = []
  const idempotencyCache = new Map<string, ChessGameSnapshot>()
  let whiteReplyTimer: ReturnType<typeof setTimeout> | null = null
  let whiteReplyPromise: Promise<ChessGameSnapshot | null> | null = null
  let whiteReplyResolve: ((snapshot: ChessGameSnapshot | null) => void) | null = null

  function clearWhiteReplyTimer() {
    if (whiteReplyTimer !== null) {
      clearTimeout(whiteReplyTimer)
      whiteReplyTimer = null
    }
  }

  function currentSnapshot(): ChessGameSnapshot | null {
    if (!hasGame) {
      return null
    }

    return buildChessGameSnapshot(engine, {
      id: gameId,
      revision,
    })
  }

  function recordTerminalStatsIfNeeded() {
    if (statsRecordedForGame || stats === null) {
      return
    }

    const view = engine.getView()
    if (!view.valid || !view.isGameOver) {
      return
    }

    const result = buildChessGameSnapshot(engine, {
      id: gameId,
      revision,
    }).result

    if (result === 'white-win') {
      stats.whiteWins += 1
    }
    else if (result === 'black-win') {
      stats.blackWins += 1
    }
    else if (result === 'draw') {
      stats.draws += 1
    }

    statsRecordedForGame = true
  }

  function applyWhiteSanInternal(san: string): ChessGameSnapshot {
    const result = engine.applySan(san, { onlySide: 'white' })
    if (!result.ok) {
      throw new ChessServiceError({
        code: 'invalid-move',
        message: `Mock White reply "${san}" was illegal.`,
      })
    }

    revision += 1
    recordTerminalStatsIfNeeded()
    const snapshot = currentSnapshot()
    if (!snapshot) {
      throw new ChessServiceError({
        code: 'no-game',
        message: 'No active mock game.',
      })
    }

    return snapshot
  }

  function scheduleWhiteReply() {
    clearWhiteReplyTimer()
    if (!autoReplyWhite || !hasGame) {
      whiteReplyPromise = null
      whiteReplyResolve = null
      return
    }

    const view = engine.getView()
    if (!view.valid || view.isGameOver || view.turn !== 'white') {
      whiteReplyPromise = null
      whiteReplyResolve = null
      return
    }

    const san = whiteReplies[view.fen]
    if (!san) {
      whiteReplyPromise = null
      whiteReplyResolve = null
      return
    }

    whiteReplyPromise = new Promise((resolve) => {
      whiteReplyResolve = resolve
      whiteReplyTimer = setTimeout(() => {
        whiteReplyTimer = null
        try {
          const snapshot = applyWhiteSanInternal(san)
          whiteReplyResolve?.(snapshot)
        }
        catch {
          whiteReplyResolve?.(currentSnapshot())
        }
        finally {
          whiteReplyResolve = null
          whiteReplyPromise = null
        }
      }, autoReplyDelayMs)
    })
  }

  function failureApplies(
    kind: 'getGame' | 'getStats' | 'submit',
    failure: MockChessFailure,
  ): boolean {
    if (failure.type === 'unavailable' || failure.type === 'timeout') {
      return true
    }

    if (kind === 'getGame') {
      return failure.type === 'game-null'
    }

    if (kind === 'getStats') {
      return failure.type === 'stats-unavailable'
    }

    return failure.type === 'stale-revision'
      || failure.type === 'invalid-move'
      || failure.type === 'forbidden'
      || failure.type === 'rate-limited'
      || failure.type === 'conflict'
  }

  async function takeFailure(
    kind: 'getGame' | 'getStats' | 'submit',
  ): Promise<MockChessFailure | null> {
    await delay(latencyMs)
    const next = pendingFailures[0]
    if (!next || !failureApplies(kind, next)) {
      return null
    }

    pendingFailures.shift()
    return next
  }

  function throwFromFailure(failure: MockChessFailure): never {
    switch (failure.type) {
      case 'stale-revision':
        throw new ChessServiceError({
          code: 'stale-revision',
          message: 'Revision mismatch.',
          snapshot: currentSnapshot(),
        })
      case 'conflict':
        throw new ChessServiceError({
          code: 'conflict',
          message: 'Move conflict.',
          snapshot: currentSnapshot(),
        })
      case 'invalid-move':
        throw new ChessServiceError({
          code: 'invalid-move',
          message: 'Illegal move.',
        })
      case 'forbidden':
        throw new ChessServiceError({
          code: 'forbidden',
          message: 'Forbidden.',
        })
      case 'rate-limited':
        throw new ChessServiceError({
          code: 'rate-limited',
          message: 'Rate limited.',
          retryAfterMs: failure.retryAfterMs ?? 1000,
        })
      case 'timeout':
        throw new ChessServiceError({
          code: 'timeout',
          message: 'Request timed out.',
        })
      case 'unavailable':
        throw new ChessServiceError({
          code: 'unavailable',
          message: 'Service unavailable.',
        })
      case 'game-null':
        throw new ChessServiceError({
          code: 'no-game',
          message: 'No active game.',
        })
      case 'stats-unavailable':
        throw new ChessServiceError({
          code: 'unavailable',
          message: 'Statistics unavailable.',
        })
      default:
        throw new ChessServiceError({
          code: 'unavailable',
          message: 'Unknown mock failure.',
        })
    }
  }

  const service: MockChessService = {
    queueFailure(failure) {
      pendingFailures.push(failure)
    },

    reset(next = {}) {
      clearWhiteReplyTimer()
      whiteReplyResolve?.(null)
      whiteReplyResolve = null
      whiteReplyPromise = null
      pendingFailures.length = 0
      idempotencyCache.clear()

      gameId = next.gameId ?? 'mock-game-1'
      latencyMs = next.latencyMs ?? latencyMs
      autoReplyWhite = next.autoReplyWhite ?? autoReplyWhite
      autoReplyDelayMs = next.autoReplyDelayMs ?? autoReplyDelayMs
      whiteReplies = next.whiteReplies ?? whiteReplies
      allowEitherSide = next.allowEitherSide ?? allowEitherSide
      hasGame = next.hasGame ?? true
      if (next.stats !== undefined) {
        stats = next.stats === null ? null : cloneStats(next.stats)
      }
      else if (stats === null) {
        stats = cloneStats(DEFAULT_STATS)
      }
      statsRecordedForGame = false
      revision = 1

      engine = createChessGameEngine({
        initialFen: next.initialFen ?? CHESS_PREVIEW_MIDGAME_BLACK_FEN,
        history: next.history,
      })
    },

    peekGame() {
      return currentSnapshot()
    },

    getRevision() {
      return revision
    },

    setStats(next) {
      stats = next === null ? null : cloneStats(next)
    },

    applyWhiteSan(san) {
      clearWhiteReplyTimer()
      return applyWhiteSanInternal(san)
    },

    async flushWhiteReply() {
      if (whiteReplyTimer !== null) {
        clearWhiteReplyTimer()
        const view = engine.getView()
        const san = view.valid ? whiteReplies[view.fen] : undefined
        if (san && view.turn === 'white' && !view.isGameOver) {
          const snapshot = applyWhiteSanInternal(san)
          whiteReplyResolve?.(snapshot)
          whiteReplyResolve = null
          whiteReplyPromise = null
          return snapshot
        }
      }

      if (whiteReplyPromise) {
        return whiteReplyPromise
      }

      return currentSnapshot()
    },

    async getCurrentGame() {
      const failure = await takeFailure('getGame')
      if (failure) {
        if (failure.type === 'game-null') {
          return null
        }
        throwFromFailure(failure)
      }

      return currentSnapshot()
    },

    async getStats() {
      const failure = await takeFailure('getStats')
      if (failure) {
        throwFromFailure(failure)
      }

      if (stats === null) {
        throw new ChessServiceError({
          code: 'unavailable',
          message: 'Statistics unavailable.',
        })
      }

      return cloneStats(stats)
    },

    async submitBlackMove(move: SubmitBlackMove) {
      const failure = await takeFailure('submit')
      if (failure) {
        throwFromFailure(failure)
      }

      if (!hasGame) {
        throw new ChessServiceError({
          code: 'no-game',
          message: 'No active community game.',
        })
      }

      const cached = idempotencyCache.get(move.requestId)
      if (cached) {
        return cached
      }

      if (move.gameId !== gameId) {
        throw new ChessServiceError({
          code: 'conflict',
          message: 'Unknown game id.',
          snapshot: currentSnapshot(),
        })
      }

      if (move.expectedRevision !== revision) {
        throw new ChessServiceError({
          code: 'stale-revision',
          message: 'Stale revision.',
          snapshot: currentSnapshot(),
        })
      }

      const view = engine.getView()
      if (!view.valid) {
        throw new ChessServiceError({
          code: 'unavailable',
          message: 'Invalid mock position.',
        })
      }

      if (
        view.isGameOver
        || view.status === 'checkmate'
        || (!allowEitherSide && view.turn !== 'black')
      ) {
        throw new ChessServiceError({
          code: 'forbidden',
          message: allowEitherSide
            ? 'No legal side can move now.'
            : 'Black cannot move now.',
          snapshot: currentSnapshot(),
        })
      }

      if (!isChessSquareId(move.from) || !isChessSquareId(move.to)) {
        throw new ChessServiceError({
          code: 'invalid-move',
          message: 'Invalid squares.',
        })
      }

      const intent: ChessMoveIntent = {
        from: move.from,
        to: move.to,
        promotion: move.promotion as ChessPiecePromotion | undefined,
      }

      const applied = engine.applyMove(
        intent,
        allowEitherSide ? { onlySide: view.turn } : { onlySide: 'black' },
      )
      if (!applied.ok) {
        throw new ChessServiceError({
          code: applied.reason === 'wrong-side' || applied.reason === 'game-over'
            ? 'forbidden'
            : 'invalid-move',
          message: `Move rejected: ${applied.reason}`,
          snapshot: currentSnapshot(),
        })
      }

      revision += 1
      recordTerminalStatsIfNeeded()
      const snapshot = currentSnapshot()
      if (!snapshot) {
        throw new ChessServiceError({
          code: 'no-game',
          message: 'No active community game.',
        })
      }

      idempotencyCache.set(move.requestId, snapshot)
      scheduleWhiteReply()
      return snapshot
    },
  }

  return service
}

export const MOCK_CHESS_DEFAULT_STATS = DEFAULT_STATS
