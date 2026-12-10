<script setup lang="ts">
import { newsletterCopy } from '~/data/newsletter'

const props = defineProps<{
  open: boolean
  email: string
  submitting?: boolean
  errorMessage?: string | null
  successMessage?: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'update:email': [value: string]
  'submit': []
  'close': []
}>()

const dialogRef = useTemplateRef<HTMLDialogElement>('dialogRef')
const titleId = useId()
const descriptionId = useId()

watch(
  () => props.open,
  (isOpen) => {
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
  },
  { immediate: true },
)

onMounted(() => {
  if (props.open && dialogRef.value && !dialogRef.value.open) {
    dialogRef.value.showModal()
  }
})

function close(): void {
  if (props.submitting) {
    return
  }
  emit('update:open', false)
  emit('close')
}

function onDialogClose(): void {
  emit('update:open', false)
  emit('close')
}

function onBackdropClick(event: MouseEvent): void {
  if (event.target === dialogRef.value && !props.submitting) {
    close()
  }
}

function onSubmit(): void {
  emit('submit')
}
</script>

<template>
  <dialog
    ref="dialogRef"
    class="newsletter-modal"
    data-testid="newsletter-subscribe-modal"
    :aria-labelledby="titleId"
    :aria-describedby="descriptionId"
    @close="onDialogClose"
    @click="onBackdropClick"
  >
    <div class="newsletter-modal__panel">
      <header class="newsletter-modal__header">
        <h2
          :id="titleId"
          class="newsletter-modal__title"
          data-testid="newsletter-modal-title"
        >
          {{ newsletterCopy.blogModalTitle }}
        </h2>

        <button
          type="button"
          class="newsletter-modal__close"
          aria-label="Close newsletter subscribe dialog"
          data-testid="newsletter-modal-close"
          :disabled="submitting"
          @click="close"
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <div class="newsletter-modal__body">
        <p
          :id="descriptionId"
          class="newsletter-modal__lede"
        >
          {{ newsletterCopy.blogModalLede }}
        </p>

        <NewsletterSubscribeForm
          :email="email"
          :submitting="submitting"
          :error-message="errorMessage"
          :success-message="successMessage"
          :show-label="true"
          layout="stack"
          :autofocus="open"
          @update:email="emit('update:email', $event)"
          @submit="onSubmit"
        />
      </div>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
.newsletter-modal {
  width: min(24rem, calc(100vw - 2rem));
  margin: auto;
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background-color: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 1.25rem 3rem color-mix(in srgb, var(--color-text) 18%, transparent);
  overflow: hidden;
}

.newsletter-modal::backdrop {
  background-color: color-mix(in srgb, var(--color-bg) 72%, transparent);
  backdrop-filter: blur(10px);
}

.newsletter-modal__panel {
  display: flex;
  flex-direction: column;
}

.newsletter-modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-block-end: 1px solid var(--color-border);
}

.newsletter-modal__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 600;
}

.newsletter-modal__close {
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

.newsletter-modal__close:hover:not(:disabled) {
  color: var(--color-text);
  background-color: var(--color-accent-muted);
}

.newsletter-modal__close:disabled {
  opacity: 0.6;
}

.newsletter-modal__close:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

.newsletter-modal__body {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
}

.newsletter-modal__lede {
  margin: 0;
  color: var(--color-text-muted);
  line-height: 1.6;
}
</style>
