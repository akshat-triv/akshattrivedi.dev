import { shallowRef } from 'vue'
import type {
  ChessGameView,
  ChessLegalDestination,
  ChessMoveIntent,
  ChessMoveResult,
  ChessPiecePromotion,
  ChessSide,
} from '~/types/chess'
import { chessPreviewWhiteReplies } from '~/data/chessPreviewFixtures'
import type { ChessLastMove, ChessSquareId } from '~/utils/chessBoard'
import {
  createChessGameEngine,
  type ChessGameEngine,
  type ChessGameEngineOptions,
} from '~/utils/chessGameEngine'
import type { ChessPositionSnapshot } from '~/utils/chessPosition'

export interface PendingPromotion {
  from: ChessSquareId
  to: ChessSquareId
  /** FEN when the promotion was requested; dismiss if the position changes. */
  fen: string
}

export interface UseChessGameOptions extends ChessGameEngineOptions {
  /** Visitors collectively play Black. */
  playableSide?: ChessSide
  /** When true, apply predefined White SAN replies after a Black move. */
  autoReplyWhite?: boolean
}

function statusMessage(view: ChessGameView, pendingPromotion: PendingPromotion | null): string {
  if (!view.valid) {
    return view.error ?? 'This preview position could not be loaded.'
  }

  if (pendingPromotion) {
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
 * Local chess.js-backed preview state. The Chess instance stays outside deep
 * reactivity; only plain snapshots and UI selection state are reactive.
 */
export function useChessGame(options: UseChessGameOptions = {}) {
  const playableSide: ChessSide = options.playableSide ?? 'black'
  const autoReplyWhite = options.autoReplyWhite ?? true

  const engine = shallowRef<ChessGameEngine>(
    createChessGameEngine({
      initialFen: options.initialFen,
      history: options.history,
    }),
  )

  const view = ref<ChessGameView>(engine.value.getView())
  const position = ref<ChessPositionSnapshot>(engine.value.getPositionSnapshot())
  const selectedSquare = ref<ChessSquareId | null>(null)
  const legalTargets = ref<ChessLegalDestination[]>([])
  const pendingPromotion = ref<PendingPromotion | null>(null)
  const previewMessage = ref<string | null>(null)
  const announcement = ref('')

  function publish(options?: { message?: string | null, announce?: string }) {
    view.value = engine.value.getView()
    position.value = engine.value.getPositionSnapshot()
    previewMessage.value = options?.message ?? statusMessage(view.value, pendingPromotion.value)
    if (options?.announce !== undefined) {
      announcement.value = options.announce
    }
  }

  function clearSelection() {
    selectedSquare.value = null
    legalTargets.value = []
  }

  function dismissPromotion() {
    pendingPromotion.value = null
  }

  function syncSelectionAfterPositionChange() {
    clearSelection()
    dismissPromotion()
  }

  function load(next: ChessGameEngineOptions = {}) {
    engine.value = createChessGameEngine(next)
    syncSelectionAfterPositionChange()
    publish({ announce: 'Preview position reset.' })
  }

  function resetToOptions(next: ChessGameEngineOptions = {}) {
    load(next)
  }

  function canInteract(): boolean {
    return view.value.valid
      && !view.value.isGameOver
      && view.value.turn === playableSide
      && pendingPromotion.value === null
  }

  function selectSquare(square: ChessSquareId) {
    if (!canInteract()) {
      return
    }

    const pieceSide = engine.value.pieceColorOn(square)
    if (pieceSide !== playableSide) {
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

  function tryAutoReplyWhite() {
    if (!autoReplyWhite || view.value.turn !== 'white' || view.value.isGameOver) {
      return
    }

    const reply = chessPreviewWhiteReplies[view.value.fen]
    if (!reply) {
      return
    }

    const result = engine.value.applySan(reply, { onlySide: 'white' })
    if (result.ok) {
      publish({
        announce: `White played ${result.move.san}.`,
      })
    }
  }

  function applyIntent(intent: ChessMoveIntent): ChessMoveResult {
    if (!view.value.valid) {
      return { ok: false, reason: 'invalid-position' }
    }

    if (pendingPromotion.value) {
      if (
        pendingPromotion.value.from !== intent.from
        || pendingPromotion.value.to !== intent.to
        || !intent.promotion
      ) {
        return { ok: false, reason: 'promotion-required' }
      }

      if (pendingPromotion.value.fen !== view.value.fen) {
        dismissPromotion()
        clearSelection()
        publish({ message: 'Promotion cancelled — the position changed.' })
        return { ok: false, reason: 'stale-position' }
      }
    }

    const result = engine.value.applyMove(intent, { onlySide: playableSide })

    if (!result.ok && result.reason === 'promotion-required') {
      pendingPromotion.value = {
        from: intent.from,
        to: intent.to,
        fen: view.value.fen,
      }
      clearSelection()
      publish({
        announce: 'Promotion required. Choose a piece.',
      })
      return result
    }

    if (!result.ok) {
      publish({
        message: result.reason === 'wrong-side'
          ? 'Waiting for my next move.'
          : result.reason === 'game-over'
            ? statusMessage(view.value, null)
            : 'That move is not legal in this preview.',
      })
      return result
    }

    dismissPromotion()
    clearSelection()
    publish({
      announce: `Moved ${result.move.san}.`,
    })
    tryAutoReplyWhite()
    publish()
    return result
  }

  /**
   * Shared pipeline for click/tap, drag, and keyboard move intents.
   */
  function submitMoveIntent(intent: ChessMoveIntent): ChessMoveResult {
    return applyIntent(intent)
  }

  function activateSquare(square: ChessSquareId) {
    if (pendingPromotion.value) {
      return
    }

    if (!view.value.valid || view.value.isGameOver) {
      publish()
      return
    }

    if (view.value.turn !== playableSide) {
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
        submitMoveIntent({ from: selectedSquare.value, to: square })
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
      return { ok: false as const, reason: 'promotion-required' as const }
    }

    return submitMoveIntent({
      from: pending.from,
      to: pending.to,
      promotion,
    })
  }

  function legalTargetSquares(): ChessSquareId[] {
    return legalTargets.value.map(target => target.to)
  }

  function isLegalCaptureSquare(square: ChessSquareId): boolean {
    return legalTargets.value.some(target => target.to === square && target.isCapture)
  }

  // Initial publish
  publish()

  return {
    playableSide,
    view: readonly(view),
    position: readonly(position),
    selectedSquare: readonly(selectedSquare),
    legalTargets: readonly(legalTargets),
    pendingPromotion: readonly(pendingPromotion),
    previewMessage: readonly(previewMessage),
    announcement: readonly(announcement),
    lastMove: computed<ChessLastMove | null>(() => view.value.lastMove),
    fen: computed(() => view.value.fen),
    disabled: computed(() => !view.value.valid || view.value.isGameOver || view.value.turn !== playableSide),
    load,
    resetToOptions,
    activateSquare,
    selectSquare,
    cancelSelection,
    submitMoveIntent,
    confirmPromotion,
    dismissPromotion: cancelSelection,
    legalTargetSquares,
    isLegalCaptureSquare,
    canInteract,
  }
}

export type UseChessGameReturn = ReturnType<typeof useChessGame>
