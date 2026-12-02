<script setup lang="ts">
import type { NuxtError } from '#app'
import { portfolio } from '~/data/portfolio'

const props = defineProps<{
  error: NuxtError
}>()

const isNotFound = computed(() => props.error.statusCode === 404)

const title = computed(() => (
  isNotFound.value ? 'Page not found' : 'Something went wrong'
))

const description = computed(() => (
  isNotFound.value
    ? 'The page or article you requested does not exist, or it is not published.'
    : 'An unexpected error occurred while loading this page.'
))

useSeoMeta({
  title: `${title.value} · ${portfolio.name}`,
  description: description.value,
})

function handleClear() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <NuxtLayout name="default">
    <div
      class="error-page"
      data-testid="error-page"
    >
      <p class="error-page__code">
        {{ error.statusCode }}
      </p>
      <h1 class="error-page__title">
        {{ title }}
      </h1>
      <p class="error-page__description">
        {{ description }}
      </p>
      <div class="error-page__actions">
        <NuxtLink
          v-if="isNotFound"
          to="/blog"
          class="error-page__link"
        >
          Back to blog
        </NuxtLink>
        <button
          type="button"
          class="error-page__button"
          @click="handleClear"
        >
          Go home
        </button>
      </div>
    </div>
  </NuxtLayout>
</template>

<style scoped lang="scss">
.error-page {
  max-width: var(--content-width);
  margin-inline: auto;
  padding: var(--space-8) var(--space-4);
}

.error-page__code {
  margin: 0 0 var(--space-2);
  color: var(--color-text-muted);
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.error-page__title {
  margin: 0 0 var(--space-3);
}

.error-page__description {
  margin: 0 0 var(--space-6);
  color: var(--color-text-muted);
  max-width: 36rem;
}

.error-page__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  align-items: center;
}

.error-page__link,
.error-page__button {
  color: var(--color-link);
  background: none;
  border: none;
  padding: 0;
  text-decoration: underline;
  text-decoration-thickness: 0.08em;
  text-underline-offset: 0.18em;
}

.error-page__link:hover,
.error-page__button:hover {
  color: var(--color-link-hover);
}
</style>
