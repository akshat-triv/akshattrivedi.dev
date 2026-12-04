<script setup lang="ts">
import { createBlackFacingSquares } from '~/utils/chessBoard'

withDefaults(defineProps<{
  label?: string
}>(), {
  label: 'Chessboard',
})

const squares = createBlackFacingSquares()
</script>

<template>
  <div
    class="chess-board"
    role="grid"
    :aria-label="label"
    data-testid="chess-board"
  >
    <div
      v-for="square in squares"
      :key="square.id"
      class="chess-board__square"
      :class="`chess-board__square--${square.tone}`"
      role="gridcell"
      :data-square="square.id"
      :data-tone="square.tone"
      :aria-label="square.id"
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
</style>
