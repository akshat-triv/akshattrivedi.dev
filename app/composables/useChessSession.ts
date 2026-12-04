import { shallowRef } from 'vue'
import type {
  ChessCumulativeStats,
  ChessGameSnapshot,
  ChessGameView,
  ChessLegalDestination,
  ChessMoveIntent,
  ChessPiecePromotion,
  ChessSide,
} from '~/types/chess'
import {
  chessServiceErrorMessage,
  isChessServiceError,
  type ChessService,
} from '~/services/chess/chessService'
import type { ChessLastMove, ChessSquareId } from '~/utils/chessBoard'
import {
  createChessGameEngine,
  type ChessGameEngine,
  type ChessGameEngineOptions,
} from '~/utils/chessGameEngine'
import {
  snapshotFirstMoveBy,
  snapshotSanHistory,
  snapshotStartFullMove,
} from '~/utils/chessSnapshot'

export interface ChessSessionPendingPromotion {
  from: ChessSquareId
  to: ChessSquareId
  fen: string
}

export interface UseChessSessionOptions {
  service: ChessService | null
  /** Restrict interaction to one side, or `'both'` for local free play. */
  playableSide?: ChessSide | 'both'
  /** Delay before auto-refreshing after a Black move while waiting for White. */
  whiteReplyRefreshDelayMs?: number
  /** Label sample/mock statistics in the UI. */
  statsAreSample?: boolean
  /**
   * When false, never submit moves (presentation / unconfigured live).
   * Defaults to true when a service is provided.
   */
  allowSubmit?: boolean
  /**
   * Poll interval for live game/stats refresh while the section is visible.
   * `0` or omitted disables polling.
   */
  pollIntervalMs?: number
}

function createRequestId(): string {
  if (import.meta.client && typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `chess-req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function statusMessage(
  view: ChessGameView | null,
  options: {
    pendingPromotion: ChessSessionPendingPromotion | null
    submitting: boolean
    loading: boolean
    serviceMessage: string | null
    noGame: boolean
  },
): string {
  if (options.serviceMessage) {
    return options.serviceMessage
  }

  if (options.loading) {
    return 'Loading the community game…'
  }

  if (options.noGame || !view) {
    return 'There is no active community game right now.'
  }

  if (!view.valid) {
    return view.error ?? 'This game position is unavailable.'
  }

  if (options.submitting) {
    return 'Submitting your move…'
  }

  if (options.pendingPromotion) {
    return 'Choose a promotion piece, or cancel.'
  }

  switch (view.status) {
    case 'checkmate':
      return view.turn === 'black'
        ? 'Checkmate — White wins.'
        : 'Checkmate — Black wins.'
    case 'stalemate':
      return 'Stalemate — draw.'
    case 'threefold-repetition':
      return 'Draw by threefold repetition.'
    case 'insufficient-material':
      return 'Draw by insufficient material.'
    case 'fifty-move-rule':
      return 'Draw by the fifty-move rule.'
    case 'draw':
      return 'Draw.'
    case 'check':
      return view.turn === 'black'
        ? 'Black is in check — your move.'
        : 'White is in check — waiting for my next move.'
    case 'active':
    default:
      return view.turn === 'black'
        ? 'Your move (Black).'
        : 'Waiting for my next move.'
  }
}

/**
 * Coordinates board UI with a ChessService. Keeps one authoritative snapshot;
 * never optimistically applies moves or score changes.
 */
export function useChessSession(options: UseChessSessionOptions) {
  const playableSide: ChessSide | 'both' = options.playableSide ?? 'black'
  const whiteReplyRefreshDelayMs = options.whiteReplyRefreshDelayMs ?? 180
  const statsAreSample = options.statsAreSample ?? true
  const allowSubmit = options.allowSubmit ?? true
  const pollIntervalMs = Math.max(0, options.pollIntervalMs ?? 0)

  const service = shallowRef<ChessService | null>(options.service)
  const engine = shallowRef<ChessGameEngine>(createChessGameEngine())

  const snapshot = ref<ChessGameSnapshot | null>(null)
  const stats = ref<ChessCumulativeStats | null>(null)
  const view = ref<ChessGameView>(engine.value.getView())
  const selectedSquare = ref<ChessSquareId | null>(null)
  const legalTargets = ref<ChessLegalDestination[]>([])
  const pendingPromotion = ref<ChessSessionPendingPromotion | null>(null)
  const statusText = ref('Loading the community game…')
  const announcement = ref('')
  const loading = ref(false)
  const submitting = ref(false)
  const refreshing = ref(false)
  const statsUnavailable = ref(false)
  const noGame = ref(false)
  const lastError = ref<string | null>(null)
  const rateLimitedUntilMs = ref(0)

  function interactionSide(): ChessSide | null {
    if (!allowSubmit || !view.value.valid || view.value.isGameOver) {
      return null
    }

    if (playableSide === 'both') {
      return view.value.turn
    }

    return view.value.turn === playableSide ? playableSide : null
  }

  let fetchGeneration = 0
  let whiteRefreshTimer: ReturnType<typeof setTimeout> | null = null
  let pollTimer: ReturnType<typeof setInterval> | null = null
  let rateLimitTimer: ReturnType<typeof setTimeout> | null = null
  let lastGameId: string | null = null

  function clearWhiteRefreshTimer() {
    if (whiteRefreshTimer !== null) {
      clearTimeout(whiteRefreshTimer)
      whiteRefreshTimer = null
    }
  }

  function clearPollTimer() {
    if (pollTimer !== null) {
      clearInterval(pollTimer)
      pollTimer = null
    }
  }

  function clearRateLimitTimer() {
    if (rateLimitTimer !== null) {
      clearTimeout(rateLimitTimer)
      rateLimitTimer = null
    }
  }

  function isRateLimitedNow(): boolean {
    return rateLimitedUntilMs.value > Date.now()
  }

  function applyRateLimitCooldown(retryAfterMs: number | undefined) {
    const cooldownMs = Math.max(0, retryAfterMs ?? 5_000)
    rateLimitedUntilMs.value = Date.now() + cooldownMs
    clearRateLimitTimer()
    rateLimitTimer = setTimeout(() => {
      rateLimitTimer = null
      rateLimitedUntilMs.value = 0
      if (lastError.value?.startsWith('Too many attempts')) {
        lastError.value = null
      }
      publish()
    }, cooldownMs)
  }

  function canPollNow(): boolean {
    if (pollIntervalMs <= 0 || !service.value || !import.meta.client) {
      return false
    }

    if (typeof document !== 'undefined' && document.hidden) {
      return false
    }

    if (typeof navigator !== 'undefined' && 'onLine' in navigator && !navigator.onLine) {
      return false
    }

    return true
  }

  function startPolling() {
    clearPollTimer()
    if (pollIntervalMs <= 0 || !service.value || !import.meta.client) {
      return
    }

    pollTimer = setInterval(() => {
      if (!canPollNow() || submitting.value) {
        return
      }
      void refreshAll({ quiet: true })
    }, pollIntervalMs)
  }

  function clearSelection() {
    selectedSquare.value = null
    legalTargets.value = []
  }

  function dismissPromotion() {
    pendingPromotion.value = null
  }

  function syncEngineFromSnapshot(next: ChessGameSnapshot | null) {
    if (!next) {
      engine.value = createChessGameEngine()
      view.value = engine.value.getView()
      return
    }

    const history = next.moves.map(move => move.san)
    engine.value = createChessGameEngine({
      initialFen: next.initialFen,
      history,
    })
    view.value = engine.value.getView()
  }

  function publish(options?: { message?: string | null, announce?: string }) {
    view.value = engine.value.getView()
    statusText.value = options?.message ?? statusMessage(view.value, {
      pendingPromotion: pendingPromotion.value,
      submitting: submitting.value,
      loading: loading.value,
      serviceMessage: lastError.value,
      noGame: noGame.value || snapshot.value === null,
    })
    if (options?.announce !== undefined) {
      announcement.value = options.announce
    }
  }

  function applyAuthoritativeSnapshot(next: ChessGameSnapshot | null, meta?: {
    announce?: string
    clearError?: boolean
  }) {
    const nextId = next?.id ?? null
    const gameChanged = nextId !== lastGameId
    lastGameId = nextId

    snapshot.value = next
    noGame.value = next === null
    if (meta?.clearError) {
      lastError.value = null
    }
    syncEngineFromSnapshot(next)
    // Always clear selection/promotion on authoritative updates so a new game ID
    // cannot keep stale history-derived UI or selected squares.
    clearSelection()
    dismissPromotion()
    publish({
      announce: meta?.announce ?? (gameChanged && next
        ? 'A new community game is available.'
        : undefined),
      message: meta?.clearError ? null : undefined,
    })
  }

  function isStaleGeneration(generation: number): boolean {
    return generation !== fetchGeneration
  }

  async function refreshStats(generation = fetchGeneration) {
    if (!service.value) {
      stats.value = null
      statsUnavailable.value = true
      return
    }

    try {
      const next = await service.value.getStats()
      if (isStaleGeneration(generation)) {
        return
      }
      stats.value = next
      statsUnavailable.value = false
    }
    catch (error) {
      if (isStaleGeneration(generation)) {
        return
      }
      stats.value = null
      statsUnavailable.value = true
      if (!isChessServiceError(error) || error.code !== 'unavailable') {
        lastError.value = chessServiceErrorMessage(error)
      }
    }
  }

  async function refreshGame(
    generation = fetchGeneration,
    options: { clearError?: boolean, announce?: string | false } = {},
  ) {
    if (!service.value) {
      applyAuthoritativeSnapshot(null, { clearError: true })
      return
    }

    refreshing.value = true
    try {
      const next = await service.value.getCurrentGame()
      if (isStaleGeneration(generation)) {
        return
      }
      const announce = options.announce === false
        ? undefined
        : options.announce ?? (next ? 'Game updated.' : 'No active game.')
      applyAuthoritativeSnapshot(next, {
        clearError: options.clearError ?? false,
        announce,
      })
    }
    catch (error) {
      if (isStaleGeneration(generation)) {
        return
      }
      if (options.announce !== false) {
        lastError.value = chessServiceErrorMessage(error)
        publish({
          announce: lastError.value,
        })
      }
    }
    finally {
      if (!isStaleGeneration(generation)) {
        refreshing.value = false
        loading.value = false
        publish()
      }
    }
  }

  async function refreshAll(options: { quiet?: boolean } = {}) {
    const generation = ++fetchGeneration
    clearWhiteRefreshTimer()
    const quiet = options.quiet === true
    if (!quiet) {
      loading.value = snapshot.value === null
      lastError.value = null
    }
    refreshing.value = true
    publish()

    await Promise.all([
      refreshGame(generation, {
        clearError: !quiet,
        announce: quiet ? false : undefined,
      }),
      refreshStats(generation),
    ])
  }

  function scheduleWhiteReplyRefresh() {
    clearWhiteRefreshTimer()
    const generation = fetchGeneration
    whiteRefreshTimer = setTimeout(() => {
      whiteRefreshTimer = null
      if (isStaleGeneration(generation)) {
        return
      }
      if (snapshot.value?.turn === 'white' && snapshot.value.status === 'active') {
        void refreshGame(generation).then(() => refreshStats(generation))
      }
    }, whiteReplyRefreshDelayMs)
  }

  function canInteract(): boolean {
    return allowSubmit
      && Boolean(service.value)
      && !loading.value
      && !submitting.value
      && !isRateLimitedNow()
      && !noGame.value
      && snapshot.value !== null
      && interactionSide() !== null
      && pendingPromotion.value === null
  }

  function selectSquare(square: ChessSquareId) {
    if (!canInteract()) {
      return
    }

    lastError.value = null

    const side = interactionSide()
    const pieceSide = engine.value.pieceColorOn(square)
    if (!side || pieceSide !== side) {
      clearSelection()
      publish()
      return
    }

    selectedSquare.value = square
    legalTargets.value = engine.value.legalDestinations(square)
    publish({
      announce: `Selected ${square}. ${legalTargets.value.length} legal ${legalTargets.value.length === 1 ? 'destination' : 'destinations'}.`,
    })
  }

  async function submitToService(intent: ChessMoveIntent) {
    if (!allowSubmit || !service.value || !snapshot.value || submitting.value) {
      return
    }

    const side = interactionSide()
    if (!side) {
      return
    }

    // Client-side legality check against the confirmed position — do not apply yet.
    const probe = createChessGameEngine({
      initialFen: snapshot.value.initialFen,
      history: snapshot.value.moves.map(move => move.san),
    })
    const probeResult = probe.applyMove(intent, { onlySide: side })

    if (!probeResult.ok && probeResult.reason === 'promotion-required') {
      pendingPromotion.value = {
        from: intent.from,
        to: intent.to,
        fen: snapshot.value.fen,
      }
      clearSelection()
      publish({ announce: 'Promotion required. Choose a piece.' })
      return
    }

    if (!probeResult.ok) {
      lastError.value = probeResult.reason === 'wrong-side'
        ? 'Waiting for my next move.'
        : probeResult.reason === 'game-over'
          ? statusMessage(view.value, {
              pendingPromotion: null,
              submitting: false,
              loading: false,
              serviceMessage: null,
              noGame: false,
            })
          : 'That move is not legal.'
      publish({ announce: lastError.value })
      return
    }

    if (
      pendingPromotion.value
      && (
        pendingPromotion.value.from !== intent.from
        || pendingPromotion.value.to !== intent.to
        || !intent.promotion
      )
    ) {
      lastError.value = 'Choose a promotion piece, or cancel.'
      publish()
      return
    }

    if (
      pendingPromotion.value
      && pendingPromotion.value.fen !== snapshot.value.fen
    ) {
      dismissPromotion()
      clearSelection()
      lastError.value = 'Promotion cancelled — the position changed.'
      publish({ announce: lastError.value })
      return
    }

    submitting.value = true
    lastError.value = null
    dismissPromotion()
    clearSelection()
    publish({ announce: 'Submitting your move…' })

    // Backend accepts requestId but does not enforce idempotency yet — send a
    // fresh key per attempt; reconcile with GET on uncertain failures instead.
    const requestId = createRequestId()
    const expectedRevision = snapshot.value.revision
    const generation = fetchGeneration

    try {
      const next = await service.value.submitBlackMove({
        gameId: snapshot.value.id,
        expectedRevision,
        from: intent.from,
        to: intent.to,
        promotion: intent.promotion,
        requestId,
      })

      if (isStaleGeneration(generation)) {
        return
      }

      applyAuthoritativeSnapshot(next, {
        clearError: true,
        announce: `Move accepted: ${probeResult.move.san}.`,
      })

      if (next.turn === 'white' && next.status === 'active') {
        scheduleWhiteReplyRefresh()
      }
      else if (next.status === 'completed') {
        await refreshStats(generation)
      }
    }
    catch (error) {
      if (isStaleGeneration(generation)) {
        return
      }

      const message = chessServiceErrorMessage(error)
      lastError.value = message

      if (isChessServiceError(error) && error.code === 'rate-limited') {
        applyRateLimitCooldown(error.retryAfterMs)
      }

      if (isChessServiceError(error) && error.snapshot) {
        applyAuthoritativeSnapshot(error.snapshot, {
          announce: message,
        })
        if (error.snapshot.status === 'completed') {
          await refreshStats(generation)
        }
      }
      else {
        // Uncertain or failed submission — reconcile with GET before another try.
        // Never silently replay the same move against a newer revision.
        await refreshGame(generation, { announce: message })
        await refreshStats(generation)
        publish({
          announce: message,
          message,
        })
      }
    }
    finally {
      if (!isStaleGeneration(generation)) {
        submitting.value = false
        publish()
      }
    }
  }

  function activateSquare(square: ChessSquareId) {
    if (pendingPromotion.value || submitting.value) {
      return
    }

    if (!view.value.valid || view.value.isGameOver || noGame.value) {
      publish()
      return
    }

    if (interactionSide() === null) {
      clearSelection()
      publish({ message: 'Waiting for my next move.' })
      return
    }

    if (selectedSquare.value) {
      if (selectedSquare.value === square) {
        clearSelection()
        publish({ announce: 'Selection cleared.' })
        return
      }

      const isTarget = legalTargets.value.some(target => target.to === square)
      if (isTarget) {
        void submitToService({ from: selectedSquare.value, to: square })
        return
      }
    }

    selectSquare(square)
  }

  function cancelSelection() {
    if (pendingPromotion.value) {
      dismissPromotion()
      publish({ announce: 'Promotion cancelled.' })
      return
    }

    if (selectedSquare.value) {
      clearSelection()
      publish({ announce: 'Selection cleared.' })
      return
    }

    publish()
  }

  function confirmPromotion(promotion: ChessPiecePromotion) {
    const pending = pendingPromotion.value
    if (!pending) {
      return
    }

    void submitToService({
      from: pending.from,
      to: pending.to,
      promotion,
    })
  }

  function submitMoveIntent(intent: ChessMoveIntent) {
    void submitToService(intent)
  }

  function setService(next: ChessService | null) {
    service.value = next
  }

  async function resetLocalGame(engineOptions: ChessGameEngineOptions = {}) {
    // Used by mock UI fixtures — resets through the mock service when available.
    const mock = service.value as ChessService & {
      reset?: (options?: ChessGameEngineOptions & { stats?: ChessCumulativeStats | null }) => void
    }

    if (typeof mock.reset === 'function') {
      mock.reset(engineOptions)
    }

    await refreshAll()
  }

  function onVisibilityOrNetworkChange() {
    if (canPollNow()) {
      startPolling()
      return
    }
    clearPollTimer()
  }

  onMounted(() => {
    if (service.value) {
      void refreshAll().then(() => {
        startPolling()
      })
    }
    else {
      applyAuthoritativeSnapshot(null, { clearError: true })
      loading.value = false
      publish()
    }

    if (import.meta.client && pollIntervalMs > 0) {
      document.addEventListener('visibilitychange', onVisibilityOrNetworkChange)
      window.addEventListener('online', onVisibilityOrNetworkChange)
      window.addEventListener('offline', onVisibilityOrNetworkChange)
    }
  })

  onBeforeUnmount(() => {
    clearWhiteRefreshTimer()
    clearPollTimer()
    clearRateLimitTimer()
    fetchGeneration += 1

    if (import.meta.client && pollIntervalMs > 0) {
      document.removeEventListener('visibilitychange', onVisibilityOrNetworkChange)
      window.removeEventListener('online', onVisibilityOrNetworkChange)
      window.removeEventListener('offline', onVisibilityOrNetworkChange)
    }
  })

  return {
    playableSide,
    statsAreSample,
    allowSubmit,
    pollIntervalMs,
    snapshot: readonly(snapshot),
    stats: readonly(stats),
    view: readonly(view),
    selectedSquare: readonly(selectedSquare),
    legalTargets: readonly(legalTargets),
    pendingPromotion: readonly(pendingPromotion),
    statusText: readonly(statusText),
    announcement: readonly(announcement),
    loading: readonly(loading),
    submitting: readonly(submitting),
    refreshing: readonly(refreshing),
    statsUnavailable: readonly(statsUnavailable),
    noGame: readonly(noGame),
    lastError: readonly(lastError),
    lastMove: computed<ChessLastMove | null>(() => view.value.lastMove),
    fen: computed(() => snapshot.value?.fen ?? ''),
    sanHistory: computed(() => snapshotSanHistory(snapshot.value)),
    historyStartFullMove: computed(() => snapshotStartFullMove(snapshot.value)),
    historyFirstMoveBy: computed(() => snapshotFirstMoveBy(snapshot.value)),
    boardDisabled: computed(() =>
      submitting.value
      || loading.value
      || isRateLimitedNow()
      || noGame.value
      || !view.value.valid
      || view.value.isGameOver
      || interactionSide() === null,
    ),
    displayStats: computed(() =>
      statsUnavailable.value ? null : stats.value,
    ),
    refresh: refreshAll,
    retry: refreshAll,
    activateSquare,
    selectSquare,
    cancelSelection,
    submitMoveIntent,
    confirmPromotion,
    setService,
    resetLocalGame,
    canInteract,
  }
}

export type UseChessSessionReturn = ReturnType<typeof useChessSession>
