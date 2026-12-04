<script setup lang="ts">
import { createBlackFacingSquares, type ChessSquareId } from '~/utils/chessBoard'
import { getChessPieceLabel, type ChessPieceCode } from '~/utils/chessPieces'
import { createPositionSnapshot } from '~/utils/chessPosition'

const props = withDefaults(defineProps<{
  label?: string
  /** FEN to render via chess.js. Invalid values fall back to an empty board. */
  fen?: string | null
}>(), {
  label: 'Chessboard',
  fen: null,
})

const squares = createBlackFacingSquares()

const snapshot = computed(() => createPositionSnapshot(props.fen))

function pieceOn(squareId: ChessSquareId): ChessPieceCode | undefined {
  return snapshot.value.pieces[squareId]
}

function squareLabel(squareId: ChessSquareId, piece: ChessPieceCode | undefined): string {
  if (!piece) {
    return squareId
  }

  return `${squareId} ${getChessPieceLabel(piece)}`
}
</script>

<template>
  <div
    class="chess-board"
    role="grid"
    :aria-label="label"
    data-testid="chess-board"
    :data-fen-valid="snapshot.valid ? 'true' : 'false'"
  >
    <div
      v-for="square in squares"
      :key="square.id"
      class="chess-board__square"
      :class="`chess-board__square--${square.tone}`"
      role="gridcell"
      :data-square="square.id"
      :data-tone="square.tone"
      :aria-label="squareLabel(square.id, pieceOn(square.id))"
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

.chess-board__coord {
  position: absolute;
  z-index: 1;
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

.chess-board__piece {
  position: absolute;
  inset: 6%;
  z-index: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
}
</style>
