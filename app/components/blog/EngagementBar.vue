<script setup lang="ts">
import type { EngagementService } from '~/services/engagement/engagementService'

const props = defineProps<{
  /** Article slug or path; normalized to bare slug for the API. */
  slug: string
  /** Distinguishes header vs footer bars in tests/a11y. */
  placement?: 'header' | 'footer'
  /** Test seam. */
  service?: EngagementService
}>()

const {
  status,
  claps,
  commentCount,
  clapped,
  errorMessage,
  mutating,
  toggleClap,
  scrollToComments,
  refresh,
} = useArticleEngagement({
  slug: () => props.slug,
  service: props.service,
})

const { isAuthenticated, ready: authReady } = useAuth()

const placement = computed(() => props.placement ?? 'header')
const clapLabel = computed(() => {
  if (!authReady.value) {
    return `Claps: ${claps.value}`
  }
  if (!isAuthenticated.value) {
    return `Sign in to clap. ${claps.value} ${claps.value === 1 ? 'clap' : 'claps'}`
  }
  return clapped.value
    ? `Remove your clap. ${claps.value} ${claps.value === 1 ? 'clap' : 'claps'}`
    : `Clap for this article. ${claps.value} ${claps.value === 1 ? 'clap' : 'claps'}`
})

const commentsLabel = computed(() => {
  const count = commentCount.value
  return `View comments. ${count} ${count === 1 ? 'comment' : 'comments'}`
})

const showError = computed(() => status.value === 'error' && Boolean(errorMessage.value))
</script>

<template>
  <div
    class="engagement-bar"
    :data-placement="placement"
    data-testid="engagement-bar"
    :aria-busy="status === 'loading' || mutating ? 'true' : undefined"
  >
    <div class="engagement-bar__controls">
      <button
        type="button"
        class="engagement-bar__clap"
        data-testid="engagement-clap"
        :aria-pressed="isAuthenticated ? clapped : undefined"
        :aria-label="clapLabel"
        :disabled="mutating || status === 'loading'"
        @click="toggleClap"
      >
        <svg
          class="engagement-bar__clap-icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <!-- Outline (default) -->
          <path
            class="engagement-bar__heart engagement-bar__heart--outline"
            fill="currentColor"
            fill-rule="evenodd"
            d="M16.792 3.904A4.989 4.989 0 0 1 21.5 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.132-1.648-4.303-3.752C5.141 14.072 2.5 12.167 2.5 9.122a4.989 4.989 0 0 1 4.708-5.218 4.21 4.21 0 0 1 3.675 1.941c.84 1.175.98 1.763 1.12 1.763s.278-.588 1.11-1.766a4.17 4.17 0 0 1 3.679-1.938m0-2a6.04 6.04 0 0 0-4.797 2.127 6.052 6.052 0 0 0-4.787-2.127A6.985 6.985 0 0 0 .458 9.122c0 3.442 2.558 5.986 5.14 8.312.916.85 1.85 1.654 2.745 2.45 1.087.966 2.22 1.974 3.247 2.857a1 1 0 0 0 1.28 0c1.028-.884 2.16-1.891 3.247-2.857.895-.796 1.829-1.6 2.745-2.45 2.582-2.326 5.14-4.87 5.14-8.312a6.985 6.985 0 0 0-6.75-7.051Z"
            clip-rule="evenodd"
          />
          <!-- Solid (when clapped) -->
          <path
            class="engagement-bar__heart engagement-bar__heart--solid"
            fill="currentColor"
            d="M16.792 3.904A4.989 4.989 0 0 1 21.5 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.132-1.648-4.303-3.752C5.141 14.072 2.5 12.167 2.5 9.122a4.989 4.989 0 0 1 4.708-5.218 4.21 4.21 0 0 1 3.675 1.941c.84 1.175.98 1.763 1.12 1.763s.278-.588 1.11-1.766a4.17 4.17 0 0 1 3.679-1.938Z"
          />
        </svg>
        <span
          class="engagement-bar__count"
          data-testid="engagement-clap-count"
        >
          {{ status === 'loading' && claps === 0 ? '—' : claps }}
        </span>
      </button>

      <button
        type="button"
        class="engagement-bar__comments"
        data-testid="engagement-comments"
        :aria-label="commentsLabel"
        @click="scrollToComments"
      >
        <svg
          class="engagement-bar__comments-icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linejoin="round"
          />
        </svg>
        <span
          class="engagement-bar__count"
          data-testid="engagement-comment-count"
        >
          {{ status === 'loading' && commentCount === 0 ? '—' : commentCount }}
        </span>
      </button>
    </div>

    <p
      v-if="showError"
      class="engagement-bar__error"
      data-testid="engagement-error"
      role="status"
    >
      <span>{{ errorMessage }}</span>
      <button
        type="button"
        class="engagement-bar__retry"
        data-testid="engagement-retry"
        @click="refresh"
      >
        Retry
      </button>
    </p>
  </div>
</template>

<style scoped lang="scss">
.engagement-bar {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-block: 0 var(--space-5);
}

.engagement-bar__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.engagement-bar__clap,
.engagement-bar__comments {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.25rem;
  padding: 0.3rem 0.7rem;
  color: var(--color-text-muted);
  font: inherit;
  font-size: 0.92rem;
  line-height: 1;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  cursor: pointer;
}

.engagement-bar__clap:hover,
.engagement-bar__comments:hover {
  color: var(--color-text);
  border-color: var(--color-text-muted);
}

.engagement-bar__clap:focus-visible,
.engagement-bar__comments:focus-visible,
.engagement-bar__retry:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

.engagement-bar__clap[aria-pressed='true'] {
  color: var(--color-accent);
  border-color: var(--color-accent);
  background-color: var(--color-accent-muted);
}

.engagement-bar__clap:disabled {
  opacity: 0.65;
  cursor: wait;
}

.engagement-bar__clap-icon,
.engagement-bar__comments-icon {
  width: 1.1rem;
  height: 1.1rem;
  flex-shrink: 0;
}

.engagement-bar__heart--solid {
  display: none;
}

.engagement-bar__clap[aria-pressed='true'] .engagement-bar__heart--outline {
  display: none;
}

.engagement-bar__clap[aria-pressed='true'] .engagement-bar__heart--solid {
  display: block;
}

.engagement-bar__count {
  font-variant-numeric: tabular-nums;
  min-width: 0.75rem;
}

.engagement-bar__error {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-2);
  margin: 0;
  color: var(--color-danger);
  font-size: 0.88rem;
}

.engagement-bar__retry {
  padding: 0;
  color: var(--color-link);
  font: inherit;
  font-size: inherit;
  background: none;
  border: none;
  cursor: pointer;
  text-decoration: underline;
}

.engagement-bar__retry:hover {
  color: var(--color-link-hover);
}

@media (prefers-reduced-motion: reduce) {
  .engagement-bar__clap,
  .engagement-bar__comments {
    transition: none;
  }
}
</style>
