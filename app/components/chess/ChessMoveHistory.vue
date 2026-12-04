<script setup lang="ts">
import type { ChessSide } from '~/types/chess'
import { pairSanHistory } from '~/utils/chessGameInfo'

const props = withDefaults(defineProps<{
  moves?: readonly string[]
  startFullMove?: number
  firstMoveBy?: ChessSide
  emptyMessage?: string
  label?: string
}>(), {
  moves: () => [],
  startFullMove: 1,
  firstMoveBy: 'white',
  emptyMessage: 'Move history will appear here.',
  label: 'Move history',
})

const rows = computed(() =>
  pairSanHistory(props.moves, {
    startFullMove: props.startFullMove,
    firstMoveBy: props.firstMoveBy,
  }),
)

const isEmpty = computed(() => rows.value.length === 0)
</script>

<template>
  <div
    class="chess-history"
    data-testid="chess-move-history"
    :data-empty="isEmpty ? 'true' : 'false'"
  >
    <p
      v-if="isEmpty"
      class="chess-history__empty"
      data-testid="chess-history-empty"
    >
      {{ emptyMessage }}
    </p>
    <ol
      v-else
      class="chess-history__list"
      :aria-label="label"
      data-testid="chess-history-list"
    >
      <li
        v-for="row in rows"
        :key="row.number"
        class="chess-history__row"
        :data-move-number="row.number"
      >
        <span class="chess-history__number">{{ row.number }}.</span>
        <span
          class="chess-history__san chess-history__san--white"
          :data-side="row.white ? 'white' : undefined"
        >
          {{ row.white ?? '…' }}
        </span>
        <span
          v-if="row.black !== null"
          class="chess-history__san chess-history__san--black"
          data-side="black"
        >
          {{ row.black }}
        </span>
      </li>
    </ol>
  </div>
</template>

<style scoped lang="scss">
.chess-history {
  min-width: 0;
}

.chess-history__empty {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.98rem;
  font-style: italic;
}

.chess-history__list {
  margin: 0;
  padding: 0;
  max-height: 12.5rem;
  overflow-x: hidden;
  overflow-y: auto;
  list-style: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-bg-accent);
  font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);
  font-size: 0.88rem;
  line-height: 1.45;
  overscroll-behavior: contain;
}

.chess-history__row {
  display: grid;
  grid-template-columns: 2.4rem minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--space-2);
  padding: 0.35rem var(--space-3);
  border-block-end: 1px solid var(--color-border);
}

.chess-history__row:last-child {
  border-block-end: 0;
}

.chess-history__number {
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

.chess-history__san {
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--color-text);
}

.chess-history__san:not([data-side]) {
  color: var(--color-text-muted);
}
</style>
