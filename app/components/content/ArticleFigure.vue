<script setup lang="ts">
import { resolvePublicAssetSrc } from '~/utils/site'

const props = defineProps<{
  src: string
  alt: string
  caption?: string
  width?: string | number
  height?: string | number
}>()

const refinedSrc = computed(() => {
  return resolvePublicAssetSrc(props.src, useRuntimeConfig().app.baseURL)
})
</script>

<template>
  <figure class="article-figure">
    <img
      class="article-figure__image"
      :src="refinedSrc"
      :alt="alt"
      :width="width"
      :height="height"
      loading="lazy"
      decoding="async"
    >
    <figcaption
      v-if="caption"
      class="article-figure__caption"
    >
      {{ caption }}
    </figcaption>
  </figure>
</template>

<style scoped lang="scss">
.article-figure {
  margin-block: 0 var(--space-5);
  margin-inline: 0;
}

.article-figure__image {
  display: block;
  width: 100%;
  max-width: 100%;
  height: auto;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
}

.article-figure__caption {
  margin-block-start: var(--space-2);
  color: var(--color-text-muted);
  font-size: 0.92rem;
  line-height: 1.5;
  text-wrap: pretty;
}
</style>
