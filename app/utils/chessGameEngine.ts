import {
  Chess,
  DEFAULT_POSITION,
  validateFen,
  type Color,
  type Move,
  type Square,
} from 'chess.js'
import { markRaw } from 'vue'
import type {
  ChessAppliedMove,
  ChessGameStatus,
  ChessGameView,
  ChessLegalDestination,
  ChessMoveIntent,
  ChessMoveRecord,
  ChessMoveResult,
  ChessPiecePromotion,
  ChessSide,
} from '../types/chess'
import { CHESS_PROMOTIONS } from '../types/chess'
import type { ChessLastMove, ChessSquareId } from './chessBoard'
import { isChessSquareId } from './chessBoard'
import {
  createPositionSnapshot,
  pieceToCode,
  type ChessPositionSnapshot,
} from './chessPosition'

export interface ChessGameEngineOptions {
  /** Starting FEN before history replay. Defaults to the standard start. */
  initialFen?: string
  /** Complete SAN history from `initialFen` (required for repetition draws). */
  history?: readonly string[]
}

export interface ChessGameEngineLoadResult {
  ok: boolean
  error: string | null
}

function colorToSide(color: Color): ChessSide {
  return color === 'w' ? 'white' : 'black'
}

function sideToColor(side: ChessSide): Color {
  return side === 'white' ? 'w' : 'b'
}

function promotionRank(promotion: string | undefined): number {
  if (!promotion) {
    return -1
  }

  return CHESS_PROMOTIONS.indexOf(promotion as ChessPiecePromotion)
}

function toAppliedMove(move: Move): ChessAppliedMove {
  const isEnPassant = move.isEnPassant()

  return {
    from: move.from as ChessSquareId,
    to: move.to as ChessSquareId,
    san: move.san,
    promotion: move.promotion as ChessPiecePromotion | undefined,
    // chess.js treats en passant separately from isCapture(); UI treats both as captures.
    isCapture: move.isCapture() || isEnPassant,
    isPromotion: move.isPromotion(),
    isEnPassant,
    isCastle: move.isKingsideCastle() || move.isQueensideCastle(),
  }
}

function lastMoveFromHistory(chess: Chess): ChessLastMove | null {
  const verbose = chess.history({ verbose: true })
  const last = verbose.at(-1)
  if (!last) {
    return null
  }

  return {
    from: last.from as ChessSquareId,
    to: last.to as ChessSquareId,
  }
}

function deriveStatus(chess: Chess): ChessGameStatus {
  if (chess.isCheckmate()) {
    return 'checkmate'
  }

  if (chess.isStalemate()) {
    return 'stalemate'
  }

  if (chess.isThreefoldRepetition()) {
    return 'threefold-repetition'
  }

  if (chess.isInsufficientMaterial()) {
    return 'insufficient-material'
  }

  if (chess.isDrawByFiftyMoves()) {
    return 'fifty-move-rule'
  }

  if (chess.isDraw()) {
    return 'draw'
  }

  if (chess.isCheck()) {
    return 'check'
  }

  return 'active'
}

/**
 * Deduplicate chess.js verbose moves that share a destination (promotion variants).
 * Prefer queen SAN as the representative label.
 */
export function legalDestinationsFromMoves(
  moves: readonly Move[],
): ChessLegalDestination[] {
  const byTo = new Map<ChessSquareId, ChessLegalDestination>()

  for (const move of moves) {
    const to = move.to as ChessSquareId
    const promotion = move.promotion as ChessPiecePromotion | undefined
    const existing = byTo.get(to)

    const isCapture = move.isCapture() || move.isEnPassant()

    if (!existing) {
      byTo.set(to, {
        to,
        san: move.san,
        isCapture,
        isPromotion: move.isPromotion(),
        promotions: promotion ? [promotion] : [],
      })
      continue
    }

    if (promotion && !existing.promotions.includes(promotion)) {
      existing.promotions.push(promotion)
    }

    if (promotionRank(promotion) === 0) {
      existing.san = move.san
    }

    existing.isCapture = existing.isCapture || isCapture
    existing.isPromotion = existing.isPromotion || move.isPromotion()
  }

  for (const destination of byTo.values()) {
    destination.promotions.sort(
      (a, b) => CHESS_PROMOTIONS.indexOf(a) - CHESS_PROMOTIONS.indexOf(b),
    )
  }

  return [...byTo.values()]
}

/**
 * Non-reactive chess.js wrapper. Keep instances behind `markRaw` / `shallowRef`.
 */
export class ChessGameEngine {
  private _initialFen: string
  private readonly chess: Chess
  private loadError: string | null = null

  constructor(options: ChessGameEngineOptions = {}) {
    const initialFen = options.initialFen?.trim() || DEFAULT_POSITION
    this._initialFen = initialFen
    this.chess = markRaw(new Chess())
    this.load(initialFen, options.history ?? [])
  }

  get initialFen(): string {
    return this._initialFen
  }

  get raw(): Chess {
    return this.chess
  }

  load(
    initialFen: string,
    history: readonly string[] = [],
  ): ChessGameEngineLoadResult {
    const trimmed = initialFen.trim() || DEFAULT_POSITION
    const validation = validateFen(trimmed)

    if (!validation.ok) {
      this.loadError = validation.error ?? 'Invalid FEN'
      try {
        this.chess.reset()
      }
      catch {
        // Keep a usable empty engine if reset fails.
      }
      return { ok: false, error: this.loadError }
    }

    try {
      this.chess.load(trimmed)

      for (const san of history) {
        this.chess.move(san)
      }

      this._initialFen = trimmed
      this.loadError = null
      return { ok: true, error: null }
    }
    catch (error) {
      this.loadError = error instanceof Error
        ? error.message
        : 'Unable to load position or replay history'
      try {
        this.chess.load(trimmed)
      }
      catch {
        this.chess.reset()
      }
      return { ok: false, error: this.loadError }
    }
  }

  reset(options: ChessGameEngineOptions = {}): ChessGameEngineLoadResult {
    return this.load(
      options.initialFen?.trim() || DEFAULT_POSITION,
      options.history ?? [],
    )
  }

  getView(): ChessGameView {
    if (this.loadError) {
      return {
        fen: '',
        initialFen: this._initialFen,
        turn: 'white',
        status: 'active',
        inCheck: false,
        isGameOver: true,
        sanHistory: [],
        lastMove: null,
        valid: false,
        error: this.loadError,
      }
    }

    const status = deriveStatus(this.chess)

    return {
      fen: this.chess.fen(),
      initialFen: this._initialFen,
      turn: colorToSide(this.chess.turn()),
      status,
      inCheck: this.chess.isCheck(),
      isGameOver: this.chess.isGameOver(),
      sanHistory: this.chess.history(),
      lastMove: lastMoveFromHistory(this.chess),
      valid: true,
      error: null,
    }
  }

  getPositionSnapshot(): ChessPositionSnapshot {
    if (this.loadError) {
      return createPositionSnapshot(null)
    }

    const pieces: ChessPositionSnapshot['pieces'] = {}
    for (const row of this.chess.board()) {
      for (const cell of row) {
        if (!cell) {
          continue
        }

        pieces[cell.square as ChessSquareId] = pieceToCode(cell)
      }
    }

    return {
      fen: this.chess.fen(),
      pieces,
      valid: true,
      error: null,
    }
  }

  /** Complete SAN move records from the initial FEN — for service snapshots. */
  getMoveRecords(): ChessMoveRecord[] {
    if (this.loadError) {
      return []
    }

    return this.chess.history({ verbose: true }).map((move, index) => ({
      ply: index + 1,
      san: move.san,
      from: move.from,
      to: move.to,
      promotion: move.promotion as ChessPiecePromotion | undefined,
    }))
  }

  legalDestinations(square: ChessSquareId): ChessLegalDestination[] {
    if (this.loadError || !isChessSquareId(square)) {
      return []
    }

    const moves = this.chess.moves({
      square: square as Square,
      verbose: true,
    })

    return legalDestinationsFromMoves(moves)
  }

  pieceColorOn(square: ChessSquareId): ChessSide | null {
    if (this.loadError || !isChessSquareId(square)) {
      return null
    }

    const piece = this.chess.get(square as Square)
    return piece ? colorToSide(piece.color) : null
  }

  /**
   * Validates and applies a move. Does not auto-promote: promotion moves require
   * an explicit `promotion` piece.
   */
  applyMove(intent: ChessMoveIntent, options?: {
    /** When set, reject moves that are not for this side. */
    onlySide?: ChessSide
  }): ChessMoveResult {
    if (this.loadError) {
      return { ok: false, reason: 'invalid-position' }
    }

    if (this.chess.isGameOver()) {
      return { ok: false, reason: 'game-over' }
    }

    const turn = colorToSide(this.chess.turn())
    if (options?.onlySide && turn !== options.onlySide) {
      return { ok: false, reason: 'wrong-side' }
    }

    if (!isChessSquareId(intent.from) || !isChessSquareId(intent.to)) {
      return { ok: false, reason: 'illegal-move' }
    }

    const candidates = this.chess.moves({
      square: intent.from as Square,
      verbose: true,
    }).filter(move => move.to === intent.to)

    if (candidates.length === 0) {
      return { ok: false, reason: 'illegal-move' }
    }

    const needsPromotion = candidates.some(move => move.isPromotion())
    if (needsPromotion && !intent.promotion) {
      return { ok: false, reason: 'promotion-required' }
    }

    if (intent.promotion && !CHESS_PROMOTIONS.includes(intent.promotion)) {
      return { ok: false, reason: 'illegal-move' }
    }

    try {
      const move = this.chess.move({
        from: intent.from,
        to: intent.to,
        promotion: intent.promotion,
      })

      if (!move) {
        return { ok: false, reason: 'illegal-move' }
      }

      return { ok: true, move: toAppliedMove(move) }
    }
    catch {
      return { ok: false, reason: 'illegal-move' }
    }
  }

  /**
   * Applies a SAN move when it is legal for the side to move.
   */
  applySan(san: string, options?: { onlySide?: ChessSide }): ChessMoveResult {
    if (this.loadError) {
      return { ok: false, reason: 'invalid-position' }
    }

    if (this.chess.isGameOver()) {
      return { ok: false, reason: 'game-over' }
    }

    const turn = colorToSide(this.chess.turn())
    if (options?.onlySide && turn !== options.onlySide) {
      return { ok: false, reason: 'wrong-side' }
    }

    try {
      const move = this.chess.move(san)
      if (!move) {
        return { ok: false, reason: 'illegal-move' }
      }

      return { ok: true, move: toAppliedMove(move) }
    }
    catch {
      return { ok: false, reason: 'illegal-move' }
    }
  }
}

export function createChessGameEngine(
  options: ChessGameEngineOptions = {},
): ChessGameEngine {
  return markRaw(new ChessGameEngine(options))
}

export function chessSideToColor(side: ChessSide): Color {
  return sideToColor(side)
}
