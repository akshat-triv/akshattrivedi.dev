<script setup lang="ts">
const props = defineProps<{
  maxLength: number
  submitting?: boolean
  initialBody?: string
  submitLabel?: string
  autofocus?: boolean
}>()

const emit = defineEmits<{
  submit: [body: string]
  cancel: []
}>()

const body = ref(props.initialBody ?? '')
const textareaRef = useTemplateRef<HTMLTextAreaElement>('textareaRef')
const fieldId = useId()

const length = computed(() => body.value.length)
const canSubmit = computed(() => {
  const trimmed = body.value.trim()
  return trimmed.length >= 1
    && trimmed.length <= props.maxLength
    && !props.submitting
})

watch(
  () => props.autofocus,
  (shouldFocus) => {
    if (!shouldFocus || !import.meta.client) {
      return
    }
    nextTick(() => {
      textareaRef.value?.focus()
    })
  },
  { immediate: true },
)

function onSubmit(): void {
  if (!canSubmit.value) {
    return
  }
  emit('submit', body.value.trim())
}

function onCancel(): void {
  emit('cancel')
}

function reset(): void {
  body.value = ''
}

defineExpose({ reset, focus: () => textareaRef.value?.focus() })
</script>

<template>
  <form
    class="comment-composer"
    data-testid="comment-composer"
    @submit.prevent="onSubmit"
  >
    <label
      class="visually-hidden"
      :for="fieldId"
    >
      Write a comment
    </label>
    <textarea
      :id="fieldId"
      ref="textareaRef"
      v-model="body"
      class="comment-composer__input"
      data-testid="comment-composer-input"
      rows="3"
      :maxlength="maxLength"
      :disabled="submitting"
      placeholder="Share your thoughts…"
    />
    <div class="comment-composer__footer">
      <p
        class="comment-composer__counter"
        data-testid="comment-composer-counter"
        aria-live="polite"
      >
        {{ length }}/{{ maxLength }}
      </p>
      <div class="comment-composer__actions">
        <button
          v-if="submitLabel === 'Save'"
          type="button"
          class="comment-composer__cancel"
          data-testid="comment-composer-cancel"
          :disabled="submitting"
          @click="onCancel"
        >
          Cancel
        </button>
        <button
          type="submit"
          class="comment-composer__submit"
          data-testid="comment-composer-submit"
          :disabled="!canSubmit"
        >
          {{ submitLabel ?? 'Post comment' }}
        </button>
      </div>
    </div>
  </form>
</template>

<style scoped lang="scss">
.comment-composer {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.comment-composer__input {
  width: 100%;
  min-height: 5.5rem;
  padding: var(--space-3);
  color: var(--color-text);
  font: inherit;
  line-height: 1.5;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  resize: vertical;
}

.comment-composer__input:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

.comment-composer__input:disabled {
  opacity: 0.7;
}

.comment-composer__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.comment-composer__counter {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.85rem;
  font-variant-numeric: tabular-nums;
}

.comment-composer__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.comment-composer__submit,
.comment-composer__cancel {
  min-height: 2.25rem;
  padding: 0.35rem 0.85rem;
  font: inherit;
  font-size: 0.92rem;
  border-radius: var(--radius-lg);
  cursor: pointer;
}

.comment-composer__submit {
  color: var(--color-surface);
  background-color: var(--color-accent);
  border: 1px solid var(--color-accent);
}

.comment-composer__submit:hover:not(:disabled) {
  filter: brightness(1.05);
}

.comment-composer__submit:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.comment-composer__cancel {
  color: var(--color-text-muted);
  background: transparent;
  border: 1px solid var(--color-border);
}

.comment-composer__cancel:hover:not(:disabled) {
  color: var(--color-text);
}

.comment-composer__submit:focus-visible,
.comment-composer__cancel:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
