import { describe, expect, it } from 'vitest'
import { CHESS_PREVIEW_MIDGAME_BLACK_FEN } from '../../app/data/chessPreviewFixtures'
import { ChessServiceError } from '../../app/services/chess/chessService'
import { createMockChessService } from '../../app/services/chess/mockChessService'

const MIDGAME = CHESS_PREVIEW_MIDGAME_BLACK_FEN

describe('createMockChessService', () => {
  it('returns an authoritative midgame snapshot and sample stats', async () => {
    const service = createMockChessService({
      latencyMs: 0,
      autoReplyWhite: false,
      initialFen: MIDGAME,
    })

    const game = await service.getCurrentGame()
    const stats = await service.getStats()

    expect(game).not.toBeNull()
    expect(game?.fen).toBe(MIDGAME)
    expect(game?.turn).toBe('black')
    expect(game?.revision).toBe(1)
    expect(stats).toEqual({ whiteWins: 3, blackWins: 1, draws: 2 })
  })

  it('accepts one Black move per revision without optimistic client state', async () => {
    const service = createMockChessService({
      latencyMs: 0,
      autoReplyWhite: false,
      initialFen: MIDGAME,
    })

    const before = await service.getCurrentGame()
    const after = await service.submitBlackMove({
      gameId: before!.id,
      expectedRevision: before!.revision,
      from: 'g8',
      to: 'f6',
      requestId: 'req-1',
    })

    expect(after.revision).toBe(before!.revision + 1)
    expect(after.turn).toBe('white')
    expect(after.moves.at(-1)?.san).toBe('Nf6')
    expect(before!.fen).toBe(MIDGAME)
  })

  it('replays idempotent submissions for the same request id', async () => {
    const service = createMockChessService({
      latencyMs: 0,
      autoReplyWhite: false,
      initialFen: MIDGAME,
    })
    const game = await service.getCurrentGame()

    const first = await service.submitBlackMove({
      gameId: game!.id,
      expectedRevision: game!.revision,
      from: 'g8',
      to: 'f6',
      requestId: 'same-req',
    })
    const second = await service.submitBlackMove({
      gameId: game!.id,
      expectedRevision: game!.revision,
      from: 'g8',
      to: 'f6',
      requestId: 'same-req',
    })

    expect(second).toEqual(first)
    expect(service.getRevision()).toBe(first.revision)
  })

  it('rejects stale revisions and illegal moves', async () => {
    const service = createMockChessService({
      latencyMs: 0,
      autoReplyWhite: false,
      initialFen: MIDGAME,
    })
    const game = await service.getCurrentGame()

    await expect(service.submitBlackMove({
      gameId: game!.id,
      expectedRevision: 99,
      from: 'g8',
      to: 'f6',
      requestId: 'stale',
    })).rejects.toMatchObject({ code: 'stale-revision' })

    await expect(service.submitBlackMove({
      gameId: game!.id,
      expectedRevision: game!.revision,
      from: 'g8',
      to: 'g5',
      requestId: 'illegal',
    })).rejects.toMatchObject({ code: 'invalid-move' })
  })

  it('simulates queued failures for timeout, rate limit, and unavailable stats', async () => {
    const service = createMockChessService({ latencyMs: 0, autoReplyWhite: false })

    service.queueFailure({ type: 'timeout' })
    await expect(service.getCurrentGame()).rejects.toBeInstanceOf(ChessServiceError)

    service.queueFailure({ type: 'rate-limited', retryAfterMs: 1500 })
    const game = await service.getCurrentGame()
    await expect(service.submitBlackMove({
      gameId: game!.id,
      expectedRevision: game!.revision,
      from: 'g8',
      to: 'f6',
      requestId: 'rate',
    })).rejects.toMatchObject({ code: 'rate-limited', retryAfterMs: 1500 })

    service.queueFailure({ type: 'stats-unavailable' })
    await expect(service.getStats()).rejects.toMatchObject({ code: 'unavailable' })

    service.queueFailure({ type: 'game-null' })
    await expect(service.getCurrentGame()).resolves.toBeNull()
  })

  it('auto-replies as White after a Black move when configured', async () => {
    const service = createMockChessService({
      latencyMs: 0,
      autoReplyDelayMs: 0,
      autoReplyWhite: true,
      initialFen: MIDGAME,
    })
    const game = await service.getCurrentGame()

    const afterBlack = await service.submitBlackMove({
      gameId: game!.id,
      expectedRevision: game!.revision,
      from: 'g8',
      to: 'f6',
      requestId: 'auto-white',
    })
    expect(afterBlack.turn).toBe('white')

    const afterWhite = await service.flushWhiteReply()
    expect(afterWhite?.turn).toBe('black')
    expect(afterWhite?.moves.map(move => move.san)).toContain('d3')
  })
})
