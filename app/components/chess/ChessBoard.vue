<script setup lang="ts">
import type { ChessMoveIntent } from '~/types/chess'
import {
  createBlackFacingSquares,
  isChessSquareId,
  type ChessBoardOrientation,
  type ChessLastMove,
  type ChessSquareId,
} from '~/utils/chessBoard'
import {
  neighborSquareBlackFacing,
  type ChessBoardArrowKey,
} from '~/utils/chessBoardNavigation'
import { getChessPieceLabel, type ChessPieceCode } from '~/utils/chessPieces'
import { createPositionSnapshot } from '~/utils/chessPosition'

const props = withDefaults(defineProps<{
  label?: string
  /** FEN to render via chess.js. Invalid values fall back to an empty board. */
  fen?: string | null
  /**
   * Board orientation API. Only Black-facing is implemented (product decision);
   * `white` is accepted but still rendered Black-facing.
   */
  orientation?: ChessBoardOrientation
  disabled?: boolean
  interactive?: boolean
  selectedSquare?: ChessSquareId | null
  lastMove?: ChessLastMove | null
  legalTargets?: readonly ChessSquareId[]
  legalCaptureTargets?: readonly ChessSquareId[]
  /** Square that currently holds keyboard focus (roving tabindex). */
  focusedSquare?: ChessSquareId | null
}>(), {
  label: 'Chessboard',
  fen: null,
  orientation: 'black',
  disabled: false,
  interactive: false,
  selectedSquare: null,
  lastMove: null,
  legalTargets: () => [],
  legalCaptureTargets: () => [],
  focusedSquare: null,
})

const emit = defineEmits<{
  'activate': [square: ChessSquareId]
  'move-intent': [intent: ChessMoveIntent]
  'cancel': []
  'update:focusedSquare': [square: ChessSquareId]
}>()

/** Always Black-facing until a flip control is explicitly approved. */
const effectiveOrientation = computed<ChessBoardOrientation>(() => 'black')

const boardRef = useTemplateRef<HTMLElement>('boardEl')
const squares = computed(() => createBlackFacingSquares())
const snapshot = computed(() => createPositionSnapshot(props.fen))
const legalTargetSet = computed(() => new Set(props.legalTargets))
const legalCaptureSet = computed(() => new Set(props.legalCaptureTargets))

const internalFocus = ref<ChessSquareId>('e8')
const dragState = ref<{
  from: ChessSquareId
  pointerId: number
  originX: number
  originY: number
  active: boolean
  piece: ChessPieceCode
} | null>(null)
const dragPosition = ref<{ x: number, y: number } | null>(null)
const suppressClickUntil = ref(0)

const DRAG_THRESHOLD_PX = 6

const focusSquare = computed({
  get: () => props.focusedSquare ?? internalFocus.value,
  set: (square: ChessSquareId) => {
    internalFocus.value = square
    emit('update:focusedSquare', square)
  },
})

const prefersReducedMotion = computed(() => {
  if (!import.meta.client) {
    return true
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
})

function pieceOn(squareId: ChessSquareId): ChessPieceCode | undefined {
  return snapshot.value.pieces[squareId]
}

function isSelected(squareId: ChessSquareId): boolean {
  return props.selectedSquare === squareId
}

function isLastMove(squareId: ChessSquareId): boolean {
  return props.lastMove?.from === squareId || props.lastMove?.to === squareId
}

function isLegalTarget(squareId: ChessSquareId): boolean {
  return legalTargetSet.value.has(squareId)
}

function isLegalCapture(squareId: ChessSquareId): boolean {
  if (legalCaptureSet.value.size > 0) {
    return legalCaptureSet.value.has(squareId)
  }

  return isLegalTarget(squareId) && Boolean(pieceOn(squareId))
}

function squareLabel(squareId: ChessSquareId, piece: ChessPieceCode | undefined): string {
  const parts: string[] = [squareId]

  if (piece) {
    parts.push(getChessPieceLabel(piece))
  }

  if (isSelected(squareId)) {
    parts.push('selected')
  }

  if (isLastMove(squareId)) {
    parts.push('last move')
  }

  if (isLegalCapture(squareId)) {
    parts.push('legal capture')
  }
  else if (isLegalTarget(squareId)) {
    parts.push('legal move')
  }

  return parts.join(', ')
}

function squareTabIndex(squareId: ChessSquareId): number | undefined {
  if (props.disabled) {
    return undefined
  }

  if (props.interactive) {
    return focusSquare.value === squareId ? 0 : -1
  }

  if (isSelected(squareId)) {
    return 0
  }

  return undefined
}

function boardRect(): DOMRect | null {
  return boardRef.value?.getBoundingClientRect() ?? null
}

/** Convert viewport pointer coords to the board's local box for the drag ghost. */
function pointerToBoardLocal(clientX: number, clientY: number): { x: number, y: number } | null {
  const rect = boardRect()
  if (!rect) {
    return null
  }

  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
  }
}

function squareAtPoint(clientX: number, clientY: number): ChessSquareId | null {
  const rect = boardRect()
  if (!rect) {
    return null
  }

  if (
    clientX < rect.left
    || clientX > rect.right
    || clientY < rect.top
    || clientY > rect.bottom
  ) {
    return null
  }

  const col = Math.min(7, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * 8)))
  const row = Math.min(7, Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * 8)))
  // Black-facing visual order matches createBlackFacingSquares.
  const index = row * 8 + col
  return squares.value[index]?.id ?? null
}

function onSquareClick(squareId: ChessSquareId, event: MouseEvent) {
  if (!props.interactive || props.disabled) {
    return
  }

  if (Date.now() < suppressClickUntil.value) {
    event.preventDefault()
    return
  }

  focusSquare.value = squareId
  emit('activate', squareId)
}

function onSquareKeydown(squareId: ChessSquareId, event: KeyboardEvent) {
  if (!props.interactive || props.disabled) {
    return
  }

  const arrowKeys: ChessBoardArrowKey[] = [
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
  ]

  if (arrowKeys.includes(event.key as ChessBoardArrowKey)) {
    event.preventDefault()
    const next = neighborSquareBlackFacing(squareId, event.key as ChessBoardArrowKey)
    if (next) {
      focusSquare.value = next
      nextTick(() => {
        const el = boardRef.value?.querySelector<HTMLElement>(`[data-square="${next}"]`)
        el?.focus()
      })
    }
    return
  }

  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('activate', squareId)
    return
  }

  if (event.key === 'Escape') {
    event.preventDefault()
    emit('cancel')
  }
}

function onPointerDown(squareId: ChessSquareId, event: PointerEvent) {
  if (!props.interactive || props.disabled || event.button !== 0) {
    return
  }

  const piece = pieceOn(squareId)
  if (!piece) {
    return
  }

  // Only start a drag gesture from a piece square; click handling covers empty targets.
  dragState.value = {
    from: squareId,
    pointerId: event.pointerId,
    originX: event.clientX,
    originY: event.clientY,
    active: false,
    piece,
  }
  dragPosition.value = pointerToBoardLocal(event.clientX, event.clientY)

  const target = event.currentTarget as HTMLElement | null
  target?.setPointerCapture?.(event.pointerId)
}

function onPointerMove(event: PointerEvent) {
  const drag = dragState.value
  if (!drag || drag.pointerId !== event.pointerId) {
    return
  }

  dragPosition.value = pointerToBoardLocal(event.clientX, event.clientY)

  if (!drag.active) {
    const dx = event.clientX - drag.originX
    const dy = event.clientY - drag.originY
    if (Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
      drag.active = true
      focusSquare.value = drag.from
      if (props.selectedSquare !== drag.from) {
        emit('activate', drag.from)
      }
    }
  }
}

function clearDrag() {
  dragState.value = null
  dragPosition.value = null
}

function onPointerUp(event: PointerEvent) {
  const drag = dragState.value
  if (!drag || drag.pointerId !== event.pointerId) {
    return
  }

  const wasActiveDrag = drag.active
  const from = drag.from
  clearDrag()

  if (!wasActiveDrag) {
    return
  }

  suppressClickUntil.value = Date.now() + 250
  const to = squareAtPoint(event.clientX, event.clientY)
  if (!to || to === from) {
    return
  }

  emit('move-intent', { from, to } satisfies ChessMoveIntent)
}

function onPointerCancel(event: PointerEvent) {
  const drag = dragState.value
  if (!drag || drag.pointerId !== event.pointerId) {
    return
  }

  if (drag.active) {
    suppressClickUntil.value = Date.now() + 250
  }

  clearDrag()
}

function onLostPointerCapture(event: PointerEvent) {
  const drag = dragState.value
  if (!drag || drag.pointerId !== event.pointerId) {
    return
  }

  clearDrag()
}

watch(() => props.fen, () => {
  clearDrag()
})

onUnmounted(() => {
  clearDrag()
})

watch(() => props.selectedSquare, (square) => {
  if (square && isChessSquareId(square)) {
    focusSquare.value = square
  }
})

defineExpose({
  focusSquare: (square: ChessSquareId) => {
    focusSquare.value = square
    nextTick(() => {
      boardRef.value?.querySelector<HTMLElement>(`[data-square="${square}"]`)?.focus()
    })
  },
})
</script>

<template>
  <div
    ref="boardEl"
    class="chess-board"
    :class="{
      'chess-board--disabled': disabled,
      'chess-board--interactive': interactive,
      'chess-board--dragging': dragState?.active,
      'chess-board--reduced-motion': prefersReducedMotion,
    }"
    role="grid"
    :aria-label="label"
    :aria-disabled="disabled ? 'true' : undefined"
    data-testid="chess-board"
    :data-fen-valid="snapshot.valid ? 'true' : 'false'"
    :data-orientation="effectiveOrientation"
    :data-orientation-requested="orientation"
    :data-disabled="disabled ? 'true' : 'false'"
    :data-interactive="interactive ? 'true' : 'false'"
  >
    <div
      v-for="square in squares"
      :key="square.id"
      class="chess-board__square"
      :class="[
        `chess-board__square--${square.tone}`,
        {
          'chess-board__square--selected': isSelected(square.id),
          'chess-board__square--last-move': isLastMove(square.id),
          'chess-board__square--legal': isLegalTarget(square.id),
          'chess-board__square--legal-capture': isLegalCapture(square.id),
        },
      ]"
      role="gridcell"
      :tabindex="squareTabIndex(square.id)"
      :data-square="square.id"
      :data-tone="square.tone"
      :data-selected="isSelected(square.id) ? 'true' : undefined"
      :data-last-move="isLastMove(square.id) ? 'true' : undefined"
      :data-legal="isLegalTarget(square.id) ? 'true' : undefined"
      :aria-label="squareLabel(square.id, pieceOn(square.id))"
      :aria-selected="isSelected(square.id) ? 'true' : undefined"
      :aria-disabled="disabled ? 'true' : undefined"
      @click="onSquareClick(square.id, $event)"
      @keydown="onSquareKeydown(square.id, $event)"
      @pointerdown="onPointerDown(square.id, $event)"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
      @lostpointercapture="onLostPointerCapture"
    >
      <span
        v-if="square.rankLabel !== null"
        class="chess-board__coord chess-board__coord--rank"
        aria-hidden="true"
      >{{ square.rankLabel }}</span>
      <span
        v-if="square.fileLabel !== null"
        class="chess-board__coord chess-board__coord--file"
        aria-hidden="true"
      >{{ square.fileLabel }}</span>

      <span
        v-if="isLegalTarget(square.id)"
        class="chess-board__legal-marker"
        aria-hidden="true"
      />

      <div
        v-if="pieceOn(square.id) && !(dragState?.active && dragState.from === square.id)"
        class="chess-board__piece"
        :data-piece-square="square.id"
      >
        <ChessPiece
          :code="pieceOn(square.id)!"
          decorative
        />
      </div>
    </div>

    <div
      v-if="dragState?.active && dragPosition"
      class="chess-board__drag-ghost"
      aria-hidden="true"
      :style="{
        left: `${dragPosition.x}px`,
        top: `${dragPosition.y}px`,
      }"
    >
      <ChessPiece
        :code="dragState.piece"
        decorative
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.chess-board {
  position: relative;
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  grid-template-rows: repeat(8, minmax(0, 1fr));
  width: 100%;
  aspect-ratio: 1 / 1;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
  background-color: var(--color-surface);
  container-type: size;
  container-name: chess-board;
  touch-action: pan-y;
}

.chess-board--interactive {
  user-select: none;
}

.chess-board--dragging {
  overflow: visible;
  touch-action: none;
  cursor: grabbing;
}

.chess-board--disabled {
  opacity: 0.72;
  filter: grayscale(0.15);
}

.chess-board__square {
  position: relative;
  min-width: 0;
  min-height: 0;
}

.chess-board--interactive .chess-board__square {
  cursor: pointer;
  touch-action: manipulation;
}

.chess-board__square--light {
  background-color: var(--color-board-square-light);
}

.chess-board__square--dark {
  background-color: var(--color-board-square-dark);
}

.chess-board__square--last-move {
  background-image: repeating-linear-gradient(
    -45deg,
    transparent,
    transparent 0.28rem,
    color-mix(in srgb, var(--color-text) 16%, transparent) 0.28rem,
    color-mix(in srgb, var(--color-text) 16%, transparent) 0.4rem
  );
  box-shadow: inset 0 0 0 999px var(--color-board-last-move);
}

.chess-board__square--legal:not(.chess-board__square--selected) {
  box-shadow: inset 0 0 0 999px var(--color-board-legal);
}

.chess-board__square--selected {
  box-shadow: inset 0 0 0 999px var(--color-board-selected);
  outline: 0.18rem solid var(--color-focus);
  outline-offset: -0.18rem;
  z-index: 1;
}

.chess-board__square--selected.chess-board__square--last-move {
  background-image: repeating-linear-gradient(
    -45deg,
    transparent,
    transparent 0.28rem,
    color-mix(in srgb, var(--color-text) 16%, transparent) 0.28rem,
    color-mix(in srgb, var(--color-text) 16%, transparent) 0.4rem
  );
}

.chess-board__square:focus {
  outline: none;
}

.chess-board__square:focus-visible {
  outline: 0.18rem solid var(--color-focus);
  outline-offset: -0.18rem;
  z-index: 2;
}

.chess-board__coord {
  position: absolute;
  z-index: 2;
  font-size: clamp(0.5rem, 8cqi, 0.75rem);
  font-weight: 600;
  line-height: 1;
  color: var(--color-board-coordinate);
  pointer-events: none;
  user-select: none;
}

.chess-board__coord--rank {
  inset-block-start: 0.2em;
  inset-inline-start: 0.25em;
}

.chess-board__coord--file {
  inset-block-end: 0.15em;
  inset-inline-end: 0.25em;
}

.chess-board__legal-marker {
  position: absolute;
  inset: 50%;
  z-index: 1;
  width: 28%;
  height: 28%;
  border: 0.14rem solid var(--color-text);
  border-radius: 50%;
  background-color: var(--color-text);
  opacity: 0.45;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.chess-board__square--legal-capture .chess-board__legal-marker {
  width: 78%;
  height: 78%;
  background-color: transparent;
  opacity: 0.7;
  border-width: 0.16rem;
}

.chess-board__piece {
  position: absolute;
  inset: 6%;
  z-index: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
  transform: translate3d(0, 0, 0);
}

.chess-board:not(.chess-board--reduced-motion) .chess-board__piece {
  transition: transform 160ms ease, opacity 160ms ease;
}

.chess-board__drag-ghost {
  position: absolute;
  z-index: 20;
  width: min(12cqi, 3.5rem);
  height: min(12cqi, 3.5rem);
  pointer-events: none;
  transform: translate(-50%, -50%);
  filter: drop-shadow(0 0.35rem 0.55rem color-mix(in srgb, var(--color-text) 28%, transparent));
}

.chess-board--disabled .chess-board__square {
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .chess-board__piece {
    transition: none !important;
  }

  .chess-board__drag-ghost {
    filter: none;
  }
}
</style>
