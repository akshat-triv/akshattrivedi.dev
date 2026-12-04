<script setup lang="ts">
import type { ChessCumulativeStats } from '~/types/chess'

const props = withDefaults(defineProps<{
  stats?: ChessCumulativeStats | null
  whiteLabel?: string
  blackLabel?: string
  drawsLabel?: string
  unavailableMessage?: string
  sampleNotice?: string
  /** When true, values are preview samples — never present as live. */
  sample?: boolean
}>(), {
  stats: null,
  whiteLabel: 'Owner (White)',
  blackLabel: 'Community (Black)',
  drawsLabel: 'Draws',
  unavailableMessage: 'Cumulative results are unavailable.',
  sampleNotice: 'Sample preview results — not live.',
  sample: false,
})

const isUnavailable = computed(() => props.stats === null || props.stats === undefined)

function displayValue(value: number | undefined): string {
  if (isUnavailable.value || value === undefined) {
    return '—'
  }

  return String(value)
}
</script>

<template>
  <div
    class="chess-scoreboard"
    data-testid="chess-scoreboard"
    :data-unavailable="isUnavailable ? 'true' : 'false'"
    :data-sample="sample ? 'true' : 'false'"
  >
    <p
      v-if="sample && !isUnavailable"
      class="chess-scoreboard__notice"
      data-testid="chess-scoreboard-sample-notice"
      role="note"
    >
      {{ sampleNotice }}
    </p>
    <p
      v-else-if="isUnavailable"
      class="chess-scoreboard__unavailable"
      data-testid="chess-scoreboard-unavailable"
    >
      {{ unavailableMessage }}
    </p>

    <dl class="chess-scoreboard__grid">
      <div class="chess-scoreboard__item">
        <dt>{{ whiteLabel }}</dt>
        <dd data-testid="chess-scoreboard-white">
          {{ displayValue(stats?.whiteWins) }}
        </dd>
      </div>
      <div class="chess-scoreboard__item">
        <dt>{{ blackLabel }}</dt>
        <dd data-testid="chess-scoreboard-black">
          {{ displayValue(stats?.blackWins) }}
        </dd>
      </div>
      <div class="chess-scoreboard__item">
        <dt>{{ drawsLabel }}</dt>
        <dd data-testid="chess-scoreboard-draws">
          {{ displayValue(stats?.draws) }}
        </dd>
      </div>
    </dl>
  </div>
</template>

<style scoped lang="scss">
.chess-scoreboard {
  display: grid;
  gap: var(--space-3);
}

.chess-scoreboard__notice,
.chess-scoreboard__unavailable {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.chess-scoreboard__unavailable {
  font-style: italic;
}

.chess-scoreboard__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-2);
  margin: 0;
}

.chess-scoreboard__item {
  min-width: 0;
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-bg-accent);
  text-align: center;
}

.chess-scoreboard__item dt {
  margin: 0 0 var(--space-2);
  color: var(--color-text-muted);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1.3;
  text-transform: uppercase;
}

.chess-scoreboard__item dd {
  margin: 0;
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: 1.35rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  line-height: 1;
}

@media (max-width: 22rem) {
  .chess-scoreboard__grid {
    grid-template-columns: 1fr;
  }

  .chess-scoreboard__item {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: var(--space-3);
    text-align: start;
  }

  .chess-scoreboard__item dt {
    margin: 0;
  }
}
</style>
