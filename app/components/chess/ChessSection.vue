<script setup lang="ts">
import { chessSection } from '~/data/chess'
import { isChessPreviewMode } from '~/utils/chessMode'

const runtimeConfig = useRuntimeConfig()

const { prefersReducedMotion } = useReducedMotion()

const showPreviewNotice = computed(() =>
  isChessPreviewMode(runtimeConfig.public.chessMode),
)

const entranceClass = computed(() => {
  if (prefersReducedMotion.value) {
    return undefined
  }

  return 'animate__animated animate__fadeInUp'
})
</script>

<template>
  <section
    class="chess"
    aria-labelledby="chess-heading"
    data-testid="chess-section"
  >
    <div
      class="chess__inner"
      :class="entranceClass"
    >
      <header class="chess__header">
        <h2 id="chess-heading">
          {{ chessSection.heading }}
        </h2>
        <p class="chess__lede">
          {{ chessSection.lede }}
        </p>
      </header>

      <p
        v-if="showPreviewNotice"
        class="chess__preview-notice"
        data-testid="chess-preview-notice"
        role="status"
      >
        {{ chessSection.previewNotice }}
      </p>

      <div class="chess__layout">
        <div
          class="chess__board-slot"
          role="img"
          :aria-label="chessSection.boardPlaceholderLabel"
          data-testid="chess-board-slot"
        >
          <div
            class="chess__board-pattern"
            aria-hidden="true"
          />
        </div>

        <div class="chess__panel">
          <div
            class="chess__panel-block"
            data-testid="chess-status-panel"
          >
            <h3 class="chess__panel-heading">
              {{ chessSection.statusHeading }}
            </h3>
            <p class="chess__panel-copy">
              {{ chessSection.statusPlaceholder }}
            </p>
          </div>

          <div
            class="chess__panel-block"
            data-testid="chess-history-panel"
          >
            <h3 class="chess__panel-heading">
              {{ chessSection.historyHeading }}
            </h3>
            <p class="chess__panel-copy">
              {{ chessSection.historyPlaceholder }}
            </p>
          </div>

          <div
            class="chess__panel-block"
            data-testid="chess-results-panel"
          >
            <h3 class="chess__panel-heading">
              {{ chessSection.resultsHeading }}
            </h3>
            <p class="chess__panel-copy">
              {{ chessSection.resultsPlaceholder }}
            </p>
          </div>

          <div
            class="chess__panel-block chess__panel-block--connect"
            data-testid="chess-connect-panel"
          >
            <h3 class="chess__panel-heading">
              {{ chessSection.chessComHeading }}
            </h3>
            <p class="chess__panel-copy">
              {{ chessSection.chessComLede }}
            </p>
            <a
              class="chess__chesscom-link"
              :href="chessSection.chessComUrl"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="chess-chesscom-link"
            >
              {{ chessSection.chessComLabel }}
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.chess {
  padding-block: var(--space-6) var(--space-7);
  border-block-start: 1px solid var(--color-border);
}

.chess__inner {
  max-width: var(--page-width);
  margin-inline: auto;
  padding-inline: var(--space-4);
}

.chess__header {
  margin-block-end: var(--space-5);
}

.chess__header h2 {
  margin: 0 0 var(--space-2);
}

.chess__lede {
  margin: 0;
  max-width: 40rem;
  color: var(--color-text-muted);
}

.chess__preview-notice {
  margin: 0 0 var(--space-5);
  max-width: 40rem;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-inline-start: 3px solid var(--color-accent);
  border-radius: var(--radius-md);
  background-color: var(--color-bg-accent);
  color: var(--color-text-muted);
  font-size: 0.95rem;
}

.chess__layout {
  display: grid;
  gap: var(--space-6);
  align-items: start;
}

.chess__board-slot {
  width: min(100%, 28rem);
  margin-inline: auto;
  aspect-ratio: 1 / 1;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
  background-color: var(--color-surface);
}

.chess__board-pattern {
  width: 100%;
  height: 100%;
  background-color: var(--color-board-square-light);
  background-image: repeating-conic-gradient(
    var(--color-board-square-dark) 0% 25%,
    var(--color-board-square-light) 0% 50%
  );
  background-size: 25% 25%;
}

.chess__panel {
  display: grid;
  gap: var(--space-5);
}

.chess__panel-heading {
  margin: 0 0 var(--space-2);
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.chess__panel-copy {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.98rem;
}

.chess__panel-block--connect .chess__panel-copy {
  margin-block-end: var(--space-3);
}

.chess__chesscom-link {
  display: inline-flex;
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  text-decoration: none;
}

.chess__chesscom-link:hover {
  text-decoration: underline;
}

@media (min-width: 48rem) {
  .chess__layout {
    grid-template-columns: minmax(0, 28rem) minmax(0, 1fr);
    gap: var(--space-7);
  }

  .chess__board-slot {
    width: 100%;
    margin-inline: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .chess__inner {
    animation: none !important;
  }
}
</style>
