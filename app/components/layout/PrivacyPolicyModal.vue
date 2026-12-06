<script setup lang="ts">
import type { PrivacyPolicyDocument } from '~/utils/privacyPolicy'
import { queryPrivacyPolicy } from '~/utils/privacyPolicy'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  /**
   * Test seam: inject a fixture document instead of querying Nuxt Content.
   */
  policy?: PrivacyPolicyDocument | null
}>()

const dialogRef = useTemplateRef<HTMLDialogElement>('dialogRef')
const titleId = useId()

const { data: queriedPolicy } = await useAsyncData('privacy-policy', async () => {
  if (props.policy !== undefined) {
    return props.policy
  }

  return queryPrivacyPolicy() as Promise<PrivacyPolicyDocument | null>
})

const policy = computed(() =>
  props.policy !== undefined ? props.policy : queriedPolicy.value,
)

watch(open, (isOpen) => {
  const dialog = dialogRef.value
  if (!dialog) {
    return
  }

  if (isOpen) {
    if (!dialog.open) {
      dialog.showModal()
    }
    return
  }

  if (dialog.open) {
    dialog.close()
  }
}, { immediate: true })

onMounted(() => {
  if (open.value && dialogRef.value && !dialogRef.value.open) {
    dialogRef.value.showModal()
  }
})

function close() {
  open.value = false
}

function onDialogClose() {
  open.value = false
}

function onBackdropClick(event: MouseEvent) {
  if (event.target === dialogRef.value) {
    close()
  }
}
</script>

<template>
  <dialog
    ref="dialogRef"
    class="privacy-modal"
    :aria-labelledby="titleId"
    @close="onDialogClose"
    @click="onBackdropClick"
  >
    <div class="privacy-modal__panel">
      <header class="privacy-modal__header">
        <h2
          :id="titleId"
          class="privacy-modal__title"
        >
          {{ policy?.title ?? 'Privacy Policy' }}
        </h2>

        <button
          type="button"
          class="privacy-modal__close"
          aria-label="Close privacy policy"
          @click="close"
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <div class="privacy-modal__body">
        <ContentRenderer
          v-if="policy"
          :value="policy"
        />
        <p
          v-else
          class="privacy-modal__fallback"
        >
          Privacy policy content is unavailable.
        </p>
      </div>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
.privacy-modal {
  width: min(42rem, calc(100vw - 2rem));
  max-height: min(85vh, 48rem);
  margin: auto;
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background-color: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 1.25rem 3rem color-mix(in srgb, var(--color-text) 18%, transparent);
  overflow: hidden;
}

.privacy-modal::backdrop {
  background-color: color-mix(in srgb, var(--color-bg) 72%, transparent);
  backdrop-filter: blur(10px);
}

.privacy-modal__panel {
  display: flex;
  flex-direction: column;
  max-height: inherit;
}

.privacy-modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-block-end: 1px solid var(--color-border);
}

.privacy-modal__title {
  margin: 0;
  font-size: 1.25rem;
}

.privacy-modal__close {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  margin: -0.25rem;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text-muted);
  font-size: 1.5rem;
  line-height: 1;
}

.privacy-modal__close:hover {
  color: var(--color-text);
  background-color: var(--color-accent-muted);
}

.privacy-modal__body {
  padding: var(--space-5);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.privacy-modal__body :deep(> :first-child) {
  margin-block-start: 0;
}

.privacy-modal__body :deep(h2) {
  font-size: 1.15rem;
  margin-block: var(--space-5) var(--space-3);
}

.privacy-modal__body :deep(h3) {
  font-size: 1.05rem;
  margin-block: var(--space-4) var(--space-2);
}

.privacy-modal__body :deep(ul),
.privacy-modal__body :deep(ol) {
  margin-block: 0 var(--space-4);
  padding-inline-start: 1.25rem;
}

.privacy-modal__body :deep(li + li) {
  margin-block-start: var(--space-2);
}

.privacy-modal__fallback {
  margin: 0;
  color: var(--color-text-muted);
}
</style>
