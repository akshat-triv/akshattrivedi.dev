<script setup lang="ts">
withDefaults(defineProps<{
  label?: string
  columns?: 1 | 2
}>(), {
  label: 'Article images',
  columns: 2,
})
</script>

<template>
  <div
    class="article-gallery"
    :class="`article-gallery--cols-${columns}`"
    role="group"
    :aria-label="label"
  >
    <slot />
  </div>
</template>

<style scoped lang="scss">
.article-gallery {
  display: grid;
  gap: var(--space-4);
  margin-block: 0 var(--space-5);
}

.article-gallery--cols-2 {
  @media (min-width: 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.article-gallery :deep(p) {
  margin: 0;
}

.article-gallery :deep(img),
.article-gallery :deep(.prose-img),
.article-gallery :deep(.article-figure) {
  margin-block-end: 0;
  width: 100%;
  height: auto;
}
</style>
