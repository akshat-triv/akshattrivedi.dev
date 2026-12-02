<script setup lang="ts">
import { resolvePublicAssetSrc } from '~/utils/site'

const props = defineProps<{
  src?: string
  alt?: string
  width?: string | number
  height?: string | number
  title?: string
}>()

const refinedSrc = computed(() => {
  const src = props.src?.trim() ?? ''
  if (!src) {
    return ''
  }

  return resolvePublicAssetSrc(src, useRuntimeConfig().app.baseURL)
})
</script>

<template>
  <img
    class="prose-img"
    :src="refinedSrc"
    :alt="alt ?? ''"
    :width="width"
    :height="height"
    :title="title"
    loading="lazy"
    decoding="async"
  >
</template>

<style scoped lang="scss">
.prose-img {
  display: block;
  max-width: 100%;
  height: auto;
  margin-block: 0 var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
}
</style>
