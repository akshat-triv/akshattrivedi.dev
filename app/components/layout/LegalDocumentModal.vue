<script setup lang="ts">
import type { LegalDocument, LegalDocumentId } from '~/utils/legalDocuments'
import {
  LEGAL_DOCUMENT_META,
  queryLegalDocument,
} from '~/utils/legalDocuments'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  documentId?: LegalDocumentId | null
  /**
   * Test seam: inject a fixture document instead of querying Nuxt Content.
   */
  document?: LegalDocument | null
}>()

const dialogRef = useTemplateRef<HTMLDialogElement>('dialogRef')
const titleId = useId()

const activeId = computed<LegalDocumentId>(() => props.documentId ?? 'privacy-policy')
const meta = computed(() => LEGAL_DOCUMENT_META[activeId.value])

const { data: privacyPolicy } = await useAsyncData('privacy-policy', async () => {
  if (props.document !== undefined) {
    return null
  }

  return queryLegalDocument('privacy-policy') as Promise<LegalDocument | null>
})

const { data: termsOfUse } = await useAsyncData('terms-of-use', async () => {
  if (props.document !== undefined) {
    return null
  }

  return queryLegalDocument('terms-of-use') as Promise<LegalDocument | null>
})

const document = computed(() => {
  if (props.document !== undefined) {
    return props.document
  }

  return activeId.value === 'terms-of-use'
    ? termsOfUse.value
    : privacyPolicy.value
})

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
    class="legal-modal"
    data-testid="legal-document-modal"
    :aria-labelledby="titleId"
    @close="onDialogClose"
    @click="onBackdropClick"
  >
    <div class="legal-modal__panel">
      <header class="legal-modal__header">
        <h2
          :id="titleId"
          class="legal-modal__title"
          data-testid="legal-document-title"
        >
          {{ document?.title ?? meta.title }}
        </h2>

        <button
          type="button"
          class="legal-modal__close"
          :aria-label="meta.closeLabel"
          @click="close"
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <div class="legal-modal__body">
        <ContentRenderer
          v-if="document"
          :value="document"
        />
        <p
          v-else
          class="legal-modal__fallback"
        >
          {{ meta.unavailableMessage }}
        </p>
      </div>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
.legal-modal {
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

.legal-modal::backdrop {
  background-color: color-mix(in srgb, var(--color-bg) 72%, transparent);
  backdrop-filter: blur(10px);
}

.legal-modal__panel {
  display: flex;
  flex-direction: column;
  max-height: inherit;
}

.legal-modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-block-end: 1px solid var(--color-border);
}

.legal-modal__title {
  margin: 0;
  font-size: 1.25rem;
}

.legal-modal__close {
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

.legal-modal__close:hover {
  color: var(--color-text);
  background-color: var(--color-accent-muted);
}

.legal-modal__body {
  padding: var(--space-5);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.legal-modal__body :deep(> :first-child) {
  margin-block-start: 0;
}

.legal-modal__body :deep(h2) {
  font-size: 1.15rem;
  margin-block: var(--space-5) var(--space-3);
}

.legal-modal__body :deep(h3) {
  font-size: 1.05rem;
  margin-block: var(--space-4) var(--space-2);
}

.legal-modal__body :deep(ul),
.legal-modal__body :deep(ol) {
  margin-block: 0 var(--space-4);
  padding-inline-start: 1.25rem;
}

.legal-modal__body :deep(li + li) {
  margin-block-start: var(--space-2);
}

.legal-modal__fallback {
  margin: 0;
  color: var(--color-text-muted);
}
</style>
