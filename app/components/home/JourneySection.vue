<script setup lang="ts">
import { portfolio } from '~/data/portfolio'

const { journey } = portfolio

const { prefersReducedMotion } = useReducedMotion()

const entranceClass = computed(() => {
  if (prefersReducedMotion.value) {
    return undefined
  }

  return 'animate__animated animate__fadeInUp'
})

function formatTenure(start: string, end: string): string {
  return `${start} – ${end}`
}
</script>

<template>
  <section
    class="journey"
    aria-labelledby="journey-heading"
  >
    <div
      class="journey__inner"
      :class="entranceClass"
    >
      <header class="journey__header">
        <h2 id="journey-heading">
          {{ journey.heading }}
        </h2>
        <p class="journey__lede">
          {{ journey.lede }}
        </p>
      </header>

      <ol
        class="journey__list"
        data-testid="journey-list"
      >
        <li
          v-for="role in journey.roles"
          :key="role.id"
          class="journey__item"
          :data-testid="`journey-role-${role.id}`"
        >
          <div
            class="journey__marker"
            aria-hidden="true"
          />
          <div class="journey__body">
            <h3 class="journey__title">
              {{ role.title }}
            </h3>
            <p class="journey__meta">
              <span class="journey__company">{{ role.company }}</span>
              <span
                class="journey__sep"
                aria-hidden="true"
              >·</span>
              <time class="journey__dates">
                {{ formatTenure(role.start, role.end) }}
              </time>
            </p>
            <p class="journey__location">
              {{ role.location }}
            </p>
            <p class="journey__description">
              {{ role.description }}
            </p>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped lang="scss">
.journey {
  padding-block: var(--space-6) var(--space-7);
  border-block-start: 1px solid var(--color-border);
}

.journey__inner {
  max-width: var(--page-width);
  margin-inline: auto;
  padding-inline: var(--space-4);
}

.journey__header {
  margin-block-end: var(--space-5);
}

.journey__header h2 {
  margin: 0 0 var(--space-2);
}

.journey__lede {
  margin: 0;
  max-width: 36rem;
  color: var(--color-text-muted);
}

.journey__list {
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
}

.journey__list::before {
  content: '';
  position: absolute;
  inset-block: var(--space-2) var(--space-2);
  inset-inline-start: 0.4rem;
  width: 1px;
  background-color: var(--color-border);
}

.journey__item {
  position: relative;
  display: grid;
  grid-template-columns: 1rem minmax(0, 1fr);
  gap: var(--space-4);
  padding-block-end: var(--space-6);
}

.journey__item:last-child {
  padding-block-end: 0;
}

.journey__marker {
  position: relative;
  z-index: 1;
  width: 0.85rem;
  height: 0.85rem;
  margin-block-start: 0.35rem;
  border: 2px solid var(--color-accent);
  border-radius: 50%;
  background-color: var(--color-bg);
}

.journey__title {
  margin: 0 0 var(--space-2);
  font-size: 1.2rem;
}

.journey__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-2);
  margin: 0 0 var(--space-1);
  color: var(--color-text);
  font-size: 0.98rem;
}

.journey__company {
  font-weight: 600;
}

.journey__sep {
  color: var(--color-border);
}

.journey__dates {
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

.journey__location {
  margin: 0 0 var(--space-3);
  color: var(--color-text-muted);
  font-size: 0.92rem;
}

.journey__description {
  margin: 0;
  max-width: var(--content-width);
  color: var(--color-text-muted);
}

@media (prefers-reduced-motion: reduce) {
  .journey__inner {
    animation: none !important;
  }
}
</style>
