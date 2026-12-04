import { describe, expect, it } from 'vitest'
import { defineComponent, nextTick } from 'vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import {
  useChessSession,
  type UseChessSessionReturn,
} from '../../app/composables/useChessSession'
import { CHESS_PREVIEW_MIDGAME_BLACK_FEN } from '../../app/data/chessPreviewFixtures'
import { createMockChessService } from '../../app/services/chess/mockChessService'

const MIDGAME = CHESS_PREVIEW_MIDGAME_BLACK_FEN

async function mountSession(
  service = createMockChessService({
    latencyMs: 0,
    autoReplyWhite: false,
    initialFen: MIDGAME,
  }),
): Promise<{ session: UseChessSessionReturn, service: ReturnType<typeof createMockChessService> }> {
  const state: { api?: UseChessSessionReturn } = {}

  const Wrapper = defineComponent({
    setup() {
      state.api = useChessSession({
        service,
        playableSide: 'black',
        whiteReplyRefreshDelayMs: 0,
        statsAreSample: true,
      })
      return () => null
    },
  })

  await mountSuspended(Wrapper)
  await nextTick()
  // Allow onMounted refresh to settle.
  await new Promise(resolve => setTimeout(resolve, 0))
  await nextTick()

  if (!state.api) {
    throw new Error('useChessSession did not initialize')
  }

  return { session: state.api, service }
}

describe('useChessSession', () => {
  it('loads one authoritative snapshot and sample stats from the mock service', async () => {
    const { session } = await mountSession()

    expect(session.snapshot.value?.fen).toBe(MIDGAME)
    expect(session.view.value.turn).toBe('black')
    expect(session.displayStats.value).toEqual({
      whiteWins: 3,
      blackWins: 1,
      draws: 2,
    })
    expect(session.statusText.value).toContain('Your move')
  })

  it('keeps the confirmed position until the mock accepts a Black move', async () => {
    const { session } = await mountSession()
    const fenBefore = session.fen.value

    session.activateSquare('g8')
    expect(session.selectedSquare.value).toBe('g8')
    expect(session.fen.value).toBe(fenBefore)

    session.submitMoveIntent({ from: 'g8', to: 'f6' })
    expect(session.fen.value).toBe(fenBefore)
    expect(session.submitting.value).toBe(true)

    await new Promise(resolve => setTimeout(resolve, 0))
    await nextTick()

    expect(session.submitting.value).toBe(false)
    expect(session.fen.value).not.toBe(fenBefore)
    expect(session.view.value.turn).toBe('white')
    expect(session.boardDisabled.value).toBe(true)
    expect(session.sanHistory.value).toContain('Nf6')
  })

  it('refreshes after a failed submission before allowing another move', async () => {
    const service = createMockChessService({
      latencyMs: 0,
      autoReplyWhite: false,
      initialFen: MIDGAME,
    })
    const { session } = await mountSession(service)

    service.queueFailure({ type: 'timeout' })
    session.submitMoveIntent({ from: 'g8', to: 'f6' })
    await new Promise(resolve => setTimeout(resolve, 0))
    await nextTick()

    expect(session.lastError.value ?? '').toMatch(/timed out|Refreshing/i)
    expect(session.fen.value).toBe(MIDGAME)
    expect(session.submitting.value).toBe(false)
    expect(session.canInteract()).toBe(true)
  })

  it('disables Black input while White to move after an accepted submission', async () => {
    const { session } = await mountSession()

    session.submitMoveIntent({ from: 'g8', to: 'f6' })
    await new Promise(resolve => setTimeout(resolve, 0))
    await nextTick()

    expect(session.view.value.turn).toBe('white')
    expect(session.canInteract()).toBe(false)
    session.activateSquare('b1')
    expect(session.selectedSquare.value).toBeNull()
  })

  it('keeps submissions disabled in read-only mode', async () => {
    const service = createMockChessService({
      latencyMs: 0,
      autoReplyWhite: false,
      initialFen: MIDGAME,
    })

    const state: { api?: UseChessSessionReturn } = {}
    const Wrapper = defineComponent({
      setup() {
        state.api = useChessSession({
          service,
          playableSide: 'black',
          allowSubmit: false,
          statsAreSample: false,
        })
        return () => null
      },
    })

    await mountSuspended(Wrapper)
    await nextTick()
    await new Promise(resolve => setTimeout(resolve, 0))
    await nextTick()

    const session = state.api!
    expect(session.allowSubmit).toBe(false)
    expect(session.canInteract()).toBe(false)
    session.activateSquare('g8')
    expect(session.selectedSquare.value).toBeNull()
    session.submitMoveIntent({ from: 'g8', to: 'f6' })
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(session.fen.value).toBe(MIDGAME)
  })

  it('clears selection when the authoritative game id changes', async () => {
    const service = createMockChessService({
      latencyMs: 0,
      autoReplyWhite: false,
      initialFen: MIDGAME,
      gameId: 'game-a',
    })
    const { session } = await mountSession(service)

    session.activateSquare('g8')
    expect(session.selectedSquare.value).toBe('g8')

    service.reset({
      gameId: 'game-b',
      initialFen: MIDGAME,
      autoReplyWhite: false,
      latencyMs: 0,
    })
    await session.refresh()
    await nextTick()

    expect(session.snapshot.value?.id).toBe('game-b')
    expect(session.selectedSquare.value).toBeNull()
  })

  it('blocks interaction during a rate-limit cooldown after a failed submit', async () => {
    const service = createMockChessService({
      latencyMs: 0,
      autoReplyWhite: false,
      initialFen: MIDGAME,
    })
    const { session } = await mountSession(service)

    service.queueFailure({ type: 'rate-limited', retryAfterMs: 2_000 })
    session.submitMoveIntent({ from: 'g8', to: 'f6' })
    await new Promise(resolve => setTimeout(resolve, 0))
    await nextTick()

    expect(session.lastError.value ?? '').toMatch(/Too many attempts/i)
    expect(session.canInteract()).toBe(false)
    expect(session.boardDisabled.value).toBe(true)
    session.activateSquare('g8')
    expect(session.selectedSquare.value).toBeNull()
  })
})
