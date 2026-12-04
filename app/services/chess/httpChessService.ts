import type {
  ChessCumulativeStats,
  ChessGameSnapshot,
  ChessServiceErrorCode,
  SubmitBlackMove,
} from '../../types/chess'
import {
  sanitizeChessGameSnapshot,
  sanitizeChessStats,
} from '../../utils/chessSnapshot'
import {
  ChessServiceError,
  isChessServiceError,
  type ChessService,
} from './chessService'

export interface HttpChessServiceOptions {
  /** Edge Function base, e.g. `https://<ref>.supabase.co/functions/v1/chess-server`. */
  baseUrl: string
  /** Publishable anon key only. Sent as Authorization + apikey when set. */
  anonKey?: string
  timeoutMs?: number
  fetch?: typeof fetch
  /**
   * When false, submitBlackMove rejects locally without POSTing.
   * Live ChessSection enables this in Phase 8+. Defaults to false.
   */
  allowSubmit?: boolean
}

const DEFAULT_TIMEOUT_MS = 12_000

interface ErrorBody {
  error?: unknown
  message?: unknown
  snapshot?: unknown
}

/**
 * HTTP ChessService adapter for the owner-deployed Supabase Edge Function.
 * GET game/stats always; POST Black moves when `allowSubmit` is true.
 */
export function createHttpChessService(
  options: HttpChessServiceOptions,
): ChessService {
  const baseUrl = normalizeBaseUrl(options.baseUrl)
  if (!baseUrl) {
    throw new Error('createHttpChessService requires a non-empty baseUrl.')
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const fetchImpl = options.fetch ?? globalThis.fetch.bind(globalThis)
  const allowSubmit = options.allowSubmit ?? false
  const anonKey = options.anonKey?.trim() || undefined

  async function requestJson(
    method: 'GET' | 'POST',
    path: string,
    body?: unknown,
  ): Promise<{ status: number, data: unknown }> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const headers: Record<string, string> = {
        Accept: 'application/json',
      }

      if (anonKey) {
        headers.Authorization = `Bearer ${anonKey}`
        headers.apikey = anonKey
      }

      if (body !== undefined) {
        headers['Content-Type'] = 'application/json'
      }

      const response = await fetchImpl(joinApiPath(baseUrl, path), {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
        // Avoid stale game/stats from browser or intermediary HTTP caches.
        cache: 'no-store',
      })

      const text = await response.text()
      let data: unknown = null
      if (text.length > 0) {
        try {
          data = JSON.parse(text) as unknown
        }
        catch {
          throw new ChessServiceError({
            code: 'unavailable',
            message: 'The chess service returned invalid JSON.',
          })
        }
      }

      if (!response.ok) {
        throw mapHttpError(response.status, data, response.headers)
      }

      return { status: response.status, data }
    }
    catch (error) {
      if (isChessServiceError(error)) {
        throw error
      }

      if (isAbortError(error)) {
        throw new ChessServiceError({
          code: 'timeout',
          message: 'The chess service request timed out.',
        })
      }

      throw new ChessServiceError({
        code: 'unavailable',
        message: 'The chess service is temporarily unavailable.',
      })
    }
    finally {
      clearTimeout(timer)
    }
  }

  return {
    async getCurrentGame(): Promise<ChessGameSnapshot | null> {
      const { data } = await requestJson('GET', '/api/chess/game')
      if (data === null) {
        return null
      }

      const snapshot = sanitizeChessGameSnapshot(data)
      if (!snapshot) {
        throw new ChessServiceError({
          code: 'unavailable',
          message: 'The chess service returned an invalid game snapshot.',
        })
      }

      return snapshot
    },

    async getStats(): Promise<ChessCumulativeStats> {
      const { data } = await requestJson('GET', '/api/chess/stats')
      const stats = sanitizeChessStats(data)
      if (!stats) {
        throw new ChessServiceError({
          code: 'unavailable',
          message: 'The chess service returned invalid statistics.',
        })
      }

      return stats
    },

    async submitBlackMove(move: SubmitBlackMove): Promise<ChessGameSnapshot> {
      if (!allowSubmit) {
        throw new ChessServiceError({
          code: 'forbidden',
          message: 'Live move submission is not enabled yet.',
        })
      }

      const { data } = await requestJson(
        'POST',
        `/api/chess/games/${encodeURIComponent(move.gameId)}/moves`,
        {
          expectedRevision: move.expectedRevision,
          from: move.from,
          to: move.to,
          ...(move.promotion ? { promotion: move.promotion } : {}),
          requestId: move.requestId,
        },
      )

      const snapshot = sanitizeChessGameSnapshot(data)
      if (!snapshot) {
        throw new ChessServiceError({
          code: 'unavailable',
          message: 'The chess service returned an invalid game snapshot.',
        })
      }

      return snapshot
    },
  }
}

export function normalizeChessApiBaseUrl(value: unknown): string {
  return normalizeBaseUrl(typeof value === 'string' ? value : '')
}

function normalizeBaseUrl(value: string): string {
  return value.trim().replace(/\/+$/, '')
}

function joinApiPath(baseUrl: string, path: string): string {
  const suffix = path.startsWith('/') ? path : `/${path}`
  return `${baseUrl}${suffix}`
}

function mapHttpError(
  status: number,
  data: unknown,
  headers: Headers,
): ChessServiceError {
  const body = (data && typeof data === 'object' ? data : {}) as ErrorBody
  const remoteCode = typeof body.error === 'string' ? body.error : undefined
  const message = typeof body.message === 'string' && body.message.trim()
    ? body.message
    : defaultMessageForStatus(status)
  const snapshot = body.snapshot === undefined
    ? undefined
    : sanitizeChessGameSnapshot(body.snapshot)

  return new ChessServiceError({
    code: mapErrorCode(status, remoteCode),
    message,
    snapshot: snapshot ?? undefined,
    retryAfterMs: parseRetryAfterMs(headers.get('Retry-After')),
  })
}

function parseRetryAfterMs(value: string | null): number | undefined {
  if (!value) {
    return undefined
  }

  const asSeconds = Number.parseInt(value, 10)
  if (Number.isFinite(asSeconds) && asSeconds >= 0) {
    return asSeconds * 1000
  }

  const asDate = Date.parse(value)
  if (Number.isFinite(asDate)) {
    return Math.max(0, asDate - Date.now())
  }

  return undefined
}

function mapErrorCode(
  status: number,
  remoteCode: string | undefined,
): ChessServiceErrorCode {
  if (remoteCode === 'stale-revision'
    || remoteCode === 'invalid-move'
    || remoteCode === 'forbidden'
    || remoteCode === 'rate-limited'
    || remoteCode === 'unavailable'
    || remoteCode === 'timeout'
    || remoteCode === 'conflict'
    || remoteCode === 'no-game'
  ) {
    return remoteCode
  }

  if (status === 409) {
    return 'stale-revision'
  }
  if (status === 403) {
    return 'forbidden'
  }
  if (status === 404) {
    return 'no-game'
  }
  if (status === 429) {
    return 'rate-limited'
  }
  if (status === 400 || status === 422) {
    return 'invalid-move'
  }

  return 'unavailable'
}

function defaultMessageForStatus(status: number): string {
  if (status === 404) {
    return 'There is no active community game right now.'
  }
  if (status === 409) {
    return 'The board is out of date.'
  }
  if (status === 429) {
    return 'Too many attempts. Please wait and try again.'
  }
  if (status === 403) {
    return 'That action is not allowed.'
  }
  return 'The chess service is temporarily unavailable.'
}

function isAbortError(error: unknown): boolean {
  return Boolean(
    error
    && typeof error === 'object'
    && 'name' in error
    && (error as { name?: string }).name === 'AbortError',
  )
}
