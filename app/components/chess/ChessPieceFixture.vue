<script setup lang="ts">
import { chessSection } from '~/data/chess'
import { CHESS_PIECE_CODES } from '~/utils/chessPieces'
</script>

<template>
  <div
    class="chess-piece-fixture"
    data-testid="chess-piece-fixture"
  >
    <h3 class="chess-piece-fixture__heading">
      {{ chessSection.pieceFixtureHeading }}
    </h3>
    <p class="chess-piece-fixture__lede">
      {{ chessSection.pieceFixtureLede }}
    </p>
    <ul
      class="chess-piece-fixture__list"
      :aria-label="chessSection.pieceFixtureHeading"
    >
      <li
        v-for="(code, index) in CHESS_PIECE_CODES"
        :key="code"
        class="chess-piece-fixture__item"
        :class="index % 2 === 0
          ? 'chess-piece-fixture__item--light'
          : 'chess-piece-fixture__item--dark'"
      >
        <div class="chess-piece-fixture__piece">
          <ChessPiece :code="code" />
        </div>
        <span class="chess-piece-fixture__code">
          {{ code }}
        </span>
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
.chess-piece-fixture {
  margin-block-start: var(--space-5);
}

.chess-piece-fixture__heading {
  margin: 0 0 var(--space-2);
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.chess-piece-fixture__lede {
  margin: 0 0 var(--space-4);
  max-width: 40rem;
  color: var(--color-text-muted);
  font-size: 0.95rem;
}

.chess-piece-fixture__list {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.chess-piece-fixture__item {
  display: grid;
  gap: var(--space-1);
  justify-items: center;
  padding: var(--space-2);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
}

.chess-piece-fixture__item--light {
  background-color: var(--color-board-square-light);
}

.chess-piece-fixture__item--dark {
  background-color: var(--color-board-square-dark);
}

.chess-piece-fixture__piece {
  width: min(100%, 3.25rem);
  aspect-ratio: 1 / 1;
}

.chess-piece-fixture__code {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-board-coordinate);
}

@media (max-width: 36rem) {
  .chess-piece-fixture__list {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 24rem) {
  .chess-piece-fixture__list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
