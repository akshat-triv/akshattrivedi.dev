<script setup lang="ts">
import {
  createBlackFacingSquares,
  type ChessBoardOrientation,
  type ChessLastMove,
  type ChessSquareId,
} from '~/utils/chessBoard'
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
  selectedSquare?: ChessSquareId | null
  lastMove?: ChessLastMove | null
  legalTargets?: readonly ChessSquareId[]
}>(), {
  label: 'Chessboard',
  fen: null,
  orientation: 'black',
  disabled: false,
  selectedSquare: null,
  lastMove: null,
  legalTargets: () => [],
})

/** Always Black-facing until a flip control is explicitly approved. */
const effectiveOrientation = computed<ChessBoardOrientation>(() => 'black')

const squares = computed(() => createBlackFacingSquares())

const snapshot = computed(() => createPositionSnapshot(props.fen))

const legalTargetSet = computed(() => new Set(props.legalTargets))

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
  if (props.disabled || !isSelected(squareId)) {
    return undefined
  }

  // Presentation focus target for review; full keyboard model arrives in Phase 3.6.
  return 0
}
</script>

<template>
  <div
    class="chess-board"
    :class="{ 'chess-board--disabled': disabled }"
    role="grid"
    :aria-label="label"
    :aria-disabled="disabled ? 'true' : undefined"
    data-testid="chess-board"
    :data-fen-valid="snapshot.valid ? 'true' : 'false'"
    :data-orientation="effectiveOrientation"
    :data-orientation-requested="orientation"
    :data-disabled="disabled ? 'true' : 'false'"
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
        v-if="pieceOn(square.id)"
        class="chess-board__piece"
      >
        <ChessPiece
          :code="pieceOn(square.id)!"
          decorative
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.chess-board {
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
}

.chess-board--disabled .chess-board__square {
  pointer-events: none;
}
</style>
