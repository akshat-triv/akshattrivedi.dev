<script setup lang="ts">
/**
 * Client-only AdSense display unit (300×600).
 * Push once per mounted <ins>; remount on article navigation via parent :key.
 */
const props = defineProps<{
  client: string
  /** AdSense data-ad-slot id (avoid prop name `slot` — reserved by Vue). */
  adSlot: string
  /** When true, load script (paused), wait, then resume + push. */
  enabled: boolean
}>()

const emit = defineEmits<{
  filled: []
  failed: []
}>()

const { loadScript, pushSlot, resumeAdRequests, pauseAdRequests } = useAdSense()

const insRef = useTemplateRef<HTMLElement>('insRef')
const pushed = ref(false)
const failed = ref(false)

async function tryInitialize() {
  if (!import.meta.client || !props.enabled || pushed.value || failed.value) {
    return
  }

  const ins = insRef.value
  if (!ins || ins.dataset.adsbygoogleStatus) {
    if (ins?.dataset.adsbygoogleStatus) {
      pushed.value = true
      emit('filled')
    }
    return
  }

  try {
    pauseAdRequests()
    await loadScript(props.client)
    if (!props.enabled || !insRef.value) {
      return
    }

    resumeAdRequests()
    const ok = pushSlot(insRef.value)
    if (ok || insRef.value.dataset.adsbygoogleStatus) {
      pushed.value = true
      emit('filled')
    }
  }
  catch {
    failed.value = true
    emit('failed')
  }
}

watch(
  () => [props.enabled, props.client, props.adSlot] as const,
  () => {
    void nextTick(() => {
      void tryInitialize()
    })
  },
  { immediate: true },
)

watch(insRef, (el) => {
  if (el) {
    void tryInitialize()
  }
}, { flush: 'post' })
</script>

<template>
  <ins
    ref="insRef"
    class="adsbygoogle adsense-unit"
    data-testid="adsense-unit"
    style="display:block;width:300px;height:600px"
    :data-ad-client="client"
    :data-ad-slot="adSlot"
  />
</template>

<style scoped lang="scss">
.adsense-unit {
  display: block;
  box-sizing: border-box;
  width: 18.75rem;
  height: 37.5rem;
  max-width: 100%;
  overflow: hidden;
  background-color: var(--color-surface);
}
</style>
