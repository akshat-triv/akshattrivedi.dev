<script setup lang="ts">
import { newsletterCopy } from '~/data/newsletter'

const props = withDefaults(defineProps<{
  email: string
  submitting?: boolean
  errorMessage?: string | null
  successMessage?: string | null
  /** Visible label above the field (Contact). When false, label is visually hidden. */
  showLabel?: boolean
  /** Compact inline layout for desktop blog expand. */
  layout?: 'stack' | 'inline'
  placeholder?: string
  submitLabel?: string
  inputId?: string
  autofocus?: boolean
}>(), {
  submitting: false,
  errorMessage: null,
  successMessage: null,
  showLabel: true,
  layout: 'stack',
  placeholder: newsletterCopy.emailPlaceholder,
  submitLabel: newsletterCopy.submitLabel,
})

const emit = defineEmits<{
  'update:email': [value: string]
  'submit': []
}>()

const generatedId = useId()
const fieldId = computed(() => props.inputId ?? generatedId)
const errorId = computed(() => `${fieldId.value}-error`)
const successId = computed(() => `${fieldId.value}-success`)
const inputRef = useTemplateRef<HTMLInputElement>('inputRef')

const describedBy = computed(() => {
  if (props.errorMessage) {
    return errorId.value
  }
  if (props.successMessage) {
    return successId.value
  }
  return undefined
})

watch(
  () => props.autofocus,
  (shouldFocus) => {
    if (!shouldFocus || !import.meta.client) {
      return
    }
    nextTick(() => {
      inputRef.value?.focus()
    })
  },
  { immediate: true },
)

function onSubmit(): void {
  if (props.submitting) {
    return
  }
  emit('submit')
}

defineExpose({
  focus: () => inputRef.value?.focus(),
})
</script>

<template>
  <form
    class="newsletter-form"
    :class="`newsletter-form--${layout}`"
    data-testid="newsletter-subscribe-form"
    novalidate
    @submit.prevent="onSubmit"
  >
    <div class="newsletter-form__fields">
      <label
        class="newsletter-form__label"
        :class="{ 'sr-only': !showLabel }"
        :for="fieldId"
      >
        {{ newsletterCopy.emailLabel }}
      </label>

      <div class="newsletter-form__controls">
        <input
          :id="fieldId"
          ref="inputRef"
          class="newsletter-form__input"
          data-testid="newsletter-email-input"
          type="email"
          name="email"
          autocomplete="email"
          inputmode="email"
          :placeholder="placeholder"
          :value="email"
          :disabled="submitting"
          :aria-invalid="errorMessage ? true : undefined"
          :aria-describedby="describedBy"
          @input="emit('update:email', ($event.target as HTMLInputElement).value)"
        >

        <button
          type="submit"
          class="newsletter-form__submit"
          data-testid="newsletter-subscribe-submit"
          :disabled="submitting"
        >
          {{ submitting ? newsletterCopy.submittingLabel : submitLabel }}
        </button>
      </div>
    </div>

    <p
      v-if="errorMessage"
      :id="errorId"
      class="newsletter-form__error"
      role="alert"
      data-testid="newsletter-subscribe-error"
    >
      {{ errorMessage }}
    </p>

    <p
      v-else-if="successMessage"
      :id="successId"
      class="newsletter-form__success"
      role="status"
      data-testid="newsletter-subscribe-success"
    >
      {{ successMessage }}
    </p>
  </form>
</template>

<style scoped lang="scss">
.newsletter-form {
  display: grid;
  gap: var(--space-2);
  width: 100%;
}

.newsletter-form__fields {
  display: grid;
  gap: var(--space-2);
}

.newsletter-form__label {
  margin: 0;
  color: var(--color-text);
  font-size: 0.95rem;
  font-weight: 600;
}

.newsletter-form__controls {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: stretch;
}

.newsletter-form--stack .newsletter-form__controls {
  flex-direction: column;
  align-items: stretch;
  gap: var(--space-4);
}

.newsletter-form--stack .newsletter-form__input {
  flex: 0 0 auto;
  width: 100%;
}

.newsletter-form--stack .newsletter-form__submit {
  align-self: flex-end;
}

.newsletter-form--inline .newsletter-form__controls {
  flex-wrap: nowrap;
}

.newsletter-form__input {
  flex: 1 1 14rem;
  min-width: 0;
  min-height: 2.75rem;
  padding: 0.55rem 0.85rem;
  color: var(--color-text);
  font: inherit;
  background-color: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  transition: border-color var(--motion-duration) var(--motion-ease);
}

.newsletter-form__input::placeholder {
  color: var(--color-text-muted);
}

.newsletter-form__input:hover:not(:disabled) {
  border-color: color-mix(in srgb, var(--color-text-muted) 55%, var(--color-border));
}

.newsletter-form__input:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

.newsletter-form__input:disabled {
  opacity: 0.7;
}

.newsletter-form__input[aria-invalid='true'] {
  border-color: color-mix(in srgb, var(--color-danger) 55%, var(--color-border));
}

.newsletter-form__submit {
  flex: 0 0 auto;
  min-height: 2.75rem;
  padding: 0.55rem 1.15rem;
  color: var(--color-surface);
  font: inherit;
  font-family: var(--font-display);
  font-weight: 600;
  letter-spacing: -0.01em;
  background-color: var(--color-accent);
  border: 1px solid var(--color-accent);
  border-radius: var(--radius-md);
  transition:
    filter var(--motion-duration) var(--motion-ease),
    opacity var(--motion-duration) var(--motion-ease);
}

.newsletter-form__submit:hover:not(:disabled) {
  filter: brightness(1.06);
}

.newsletter-form__submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.newsletter-form__submit:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

.newsletter-form__error,
.newsletter-form__success {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.5;
}

.newsletter-form__error {
  color: var(--color-danger);
}

.newsletter-form__success {
  color: var(--color-text-muted);
}
</style>
