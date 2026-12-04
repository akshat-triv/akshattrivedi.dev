<script setup lang="ts">
import { chessSection } from '~/data/chess'
import { chessFenFixtures } from '~/data/chessFixtures'
</script>

<template>
  <div
    class="chess-position-fixture"
    data-testid="chess-position-fixture"
  >
    <h3 class="chess-position-fixture__heading">
      {{ chessSection.positionFixtureHeading }}
    </h3>
    <p class="chess-position-fixture__lede">
      {{ chessSection.positionFixtureLede }}
    </p>

    <div class="chess-position-fixture__grid">
      <figure
        class="chess-position-fixture__board"
        data-testid="chess-position-starting"
      >
        <ChessBoard
          :fen="chessFenFixtures.starting"
          :label="chessSection.positionStartingLabel"
        />
        <figcaption>{{ chessSection.positionStartingLabel }}</figcaption>
      </figure>

      <figure
        class="chess-position-fixture__board"
        data-testid="chess-position-invalid"
      >
        <ChessBoard
          :fen="chessFenFixtures.invalid"
          :label="chessSection.positionInvalidLabel"
        />
        <figcaption>{{ chessSection.positionInvalidLabel }}</figcaption>
      </figure>
    </div>
  </div>
</template>

<style scoped lang="scss">
.chess-position-fixture {
  margin-block-start: var(--space-5);
}

.chess-position-fixture__heading {
  margin: 0 0 var(--space-2);
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.chess-position-fixture__lede {
  margin: 0 0 var(--space-4);
  max-width: 40rem;
  color: var(--color-text-muted);
  font-size: 0.95rem;
}

.chess-position-fixture__grid {
  display: grid;
  gap: var(--space-5);
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
}

.chess-position-fixture__board {
  margin: 0;
}

.chess-position-fixture__board figcaption {
  margin-block-start: var(--space-2);
  color: var(--color-text-muted);
  font-size: 0.9rem;
}
</style>
