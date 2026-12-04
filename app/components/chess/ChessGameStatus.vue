<script setup lang="ts">
import type { ChessGameResult, ChessGameStatusKind, ChessSide } from '~/types/chess'

const props = withDefaults(defineProps<{
  kind: ChessGameStatusKind
  message: string
  turn?: ChessSide | null
  result?: ChessGameResult | null
  /** When false, skip the live region (parent already announces). */
  announce?: boolean
}>(), {
  turn: null,
  result: null,
  announce: true,
})

const statusTone = computed(() => {
  switch (props.kind) {
    case 'check':
      return 'check'
    case 'terminal':
      return props.result === 'draw' ? 'draw' : 'terminal'
    case 'unavailable':
      return 'unavailable'
    default:
      return 'active'
  }
})
</script>

<template>
  <p
    class="chess-status"
    :class="`chess-status--${statusTone}`"
    :data-status-kind="kind"
    :data-status-turn="turn ?? undefined"
    :data-status-result="result ?? undefined"
    :role="announce ? 'status' : undefined"
    :aria-live="announce ? 'polite' : undefined"
    data-testid="chess-status-message"
  >
    {{ message }}
  </p>
</template>

<style scoped lang="scss">
.chess-status {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.98rem;
  line-height: 1.45;
}

.chess-status--check {
  color: var(--color-warning);
}

.chess-status--terminal {
  color: var(--color-text);
  font-weight: 600;
}

.chess-status--draw {
  color: var(--color-text);
  font-weight: 600;
}

.chess-status--unavailable {
  color: var(--color-text-muted);
  font-style: italic;
}
</style>
