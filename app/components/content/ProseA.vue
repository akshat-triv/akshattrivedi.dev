<script setup lang="ts">
import { normalizePageUrl } from '~/utils/normalizePageUrl'

const props = defineProps<{
  href?: string
  target?: string
}>()

const normalizedHref = computed(() => normalizePageUrl(props.href ?? ''))
</script>

<template>
  <NuxtLink
    :href="normalizedHref"
    :target="target"
  >
    <slot />
  </NuxtLink>
</template>
