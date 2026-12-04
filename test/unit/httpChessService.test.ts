import { describe, expect, it, vi } from 'vitest'
import { ChessServiceError } from '../../app/services/chess/chessService'
import { createHttpChessService } from '../../app/services/chess/httpChessService'

const SAMPLE_SNAPSHOT = {
  id: '42',
  revision: 3,
  initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
  turn: 'black',
  status: 'active',
  result: null,
  moves: [
    { ply: 1, san: 'e4', from: 'e2', to: 'e4' },
  ],
  updatedAt: '2026-12-04T12:00:00.000Z',
}

const SAMPLE_STATS = {
  whiteWins: 2,
  blackWins: 1,
  draws: 0,
}

function jsonResponse(data: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(data), {
    status: init.status ?? 200,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  })
}

describe('createHttpChessService', () => {
  it('GETs the current game and stats with anon headers', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith('/api/chess/game')) {
        return jsonResponse(SAMPLE_SNAPSHOT)
      }
      if (url.endsWith('/api/chess/stats')) {
        return jsonResponse(SAMPLE_STATS)
      }
      throw new Error(`Unexpected URL: ${url}`)
    })

    const service = createHttpChessService({
      baseUrl: 'https://example.supabase.co/functions/v1/chess-server/',
      anonKey: 'anon-test-key',
      fetch: fetchMock as typeof fetch,
      allowSubmit: false,
    })

    await expect(service.getCurrentGame()).resolves.toMatchObject({
      id: '42',
      revision: 3,
      turn: 'black',
    })
    await expect(service.getStats()).resolves.toEqual(SAMPLE_STATS)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    const [gameUrl, gameInit] = fetchMock.mock.calls[0]!
    expect(String(gameUrl)).toBe(
      'https://example.supabase.co/functions/v1/chess-server/api/chess/game',
    )
    expect(gameInit?.headers).toMatchObject({
      Authorization: 'Bearer anon-test-key',
      apikey: 'anon-test-key',
      Accept: 'application/json',
    })
    expect(gameInit?.cache).toBe('no-store')
  })

  it('treats a JSON null game body as no active game', async () => {
    const service = createHttpChessService({
      baseUrl: 'https://example.supabase.co/functions/v1/chess-server',
      fetch: vi.fn(async () => jsonResponse(null)) as typeof fetch,
    })

    await expect(service.getCurrentGame()).resolves.toBeNull()
  })

  it('rejects invalid remote payloads', async () => {
    const service = createHttpChessService({
      baseUrl: 'https://example.supabase.co/functions/v1/chess-server',
      fetch: vi.fn(async () => jsonResponse({ id: 'bad' })) as typeof fetch,
    })

    await expect(service.getCurrentGame()).rejects.toMatchObject({
      code: 'unavailable',
    })
  })

  it('maps HTTP error bodies to ChessServiceError codes', async () => {
    const service = createHttpChessService({
      baseUrl: 'https://example.supabase.co/functions/v1/chess-server',
      fetch: vi.fn(async () => jsonResponse(
        { error: 'stale-revision', message: 'Revision mismatch.', snapshot: SAMPLE_SNAPSHOT },
        { status: 409 },
      )) as typeof fetch,
    })

    await expect(service.getCurrentGame()).rejects.toBeInstanceOf(ChessServiceError)
    try {
      await service.getCurrentGame()
    }
    catch (error) {
      expect(error).toMatchObject({
        code: 'stale-revision',
        message: 'Revision mismatch.',
        snapshot: expect.objectContaining({ id: '42' }),
      })
    }
  })

  it('rejects submitBlackMove locally when allowSubmit is false', async () => {
    const fetchMock = vi.fn()
    const service = createHttpChessService({
      baseUrl: 'https://example.supabase.co/functions/v1/chess-server',
      fetch: fetchMock as typeof fetch,
      allowSubmit: false,
    })

    await expect(service.submitBlackMove({
      gameId: '42',
      expectedRevision: 3,
      from: 'e7',
      to: 'e5',
      requestId: 'req-1',
    })).rejects.toMatchObject({
      code: 'forbidden',
      message: 'Live move submission is not enabled yet.',
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('POSTs Black moves with revision, squares, and requestId when enabled', async () => {
    const afterMove = {
      ...SAMPLE_SNAPSHOT,
      revision: 4,
      turn: 'white',
      fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
      moves: [
        ...SAMPLE_SNAPSHOT.moves,
        { ply: 2, san: 'e5', from: 'e7', to: 'e5' },
      ],
    }
    const fetchMock = vi.fn(async () => jsonResponse(afterMove))
    const service = createHttpChessService({
      baseUrl: 'https://example.supabase.co/functions/v1/chess-server',
      anonKey: 'anon-test-key',
      fetch: fetchMock as typeof fetch,
      allowSubmit: true,
    })

    await expect(service.submitBlackMove({
      gameId: '42',
      expectedRevision: 3,
      from: 'e7',
      to: 'e5',
      requestId: 'req-live-1',
    })).resolves.toMatchObject({
      id: '42',
      revision: 4,
      turn: 'white',
    })

    const [url, init] = fetchMock.mock.calls[0]!
    expect(String(url)).toBe(
      'https://example.supabase.co/functions/v1/chess-server/api/chess/games/42/moves',
    )
    expect(init?.method).toBe('POST')
    expect(init?.headers).toMatchObject({
      'Authorization': 'Bearer anon-test-key',
      'apikey': 'anon-test-key',
      'Content-Type': 'application/json',
    })
    expect(JSON.parse(String(init?.body))).toEqual({
      expectedRevision: 3,
      from: 'e7',
      to: 'e5',
      requestId: 'req-live-1',
    })
  })

  it('maps POST conflict responses and honors Retry-After', async () => {
    const service = createHttpChessService({
      baseUrl: 'https://example.supabase.co/functions/v1/chess-server',
      fetch: vi.fn(async () => jsonResponse(
        { error: 'rate-limited', message: 'Slow down.' },
        {
          status: 429,
          headers: { 'Retry-After': '3' },
        },
      )) as typeof fetch,
      allowSubmit: true,
    })

    try {
      await service.submitBlackMove({
        gameId: '42',
        expectedRevision: 3,
        from: 'e7',
        to: 'e5',
        requestId: 'req-rate',
      })
      expect.unreachable('expected rate-limited error')
    }
    catch (error) {
      expect(error).toMatchObject({
        code: 'rate-limited',
        message: 'Slow down.',
        retryAfterMs: 3000,
      })
    }
  })

  it('maps aborted requests to timeout errors', async () => {
    const service = createHttpChessService({
      baseUrl: 'https://example.supabase.co/functions/v1/chess-server',
      timeoutMs: 5,
      fetch: vi.fn(async (_url, init) => {
        return await new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const error = new Error('aborted')
            error.name = 'AbortError'
            reject(error)
          })
        })
      }) as typeof fetch,
    })

    await expect(service.getStats()).rejects.toMatchObject({
      code: 'timeout',
    })
  })
})
