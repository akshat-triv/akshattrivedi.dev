<script setup lang="ts">
import { newsletterCopy } from '~/data/newsletter'
import type { NewsletterService } from '~/services/newsletter/newsletterService'

const props = defineProps<{
  /** Test seam forwarded to useNewsletter. */
  service?: NewsletterService
}>()

const {
  email,
  submitting,
  errorMessage,
  successMessage,
  isEnabled,
  subscribe,
  clearFeedback,
} = useNewsletter({ service: props.service })

const { prefersReducedMotion } = useReducedMotion()

const desktopExpanded = ref(false)
const modalOpen = ref(false)
const inputRef = useTemplateRef<HTMLInputElement>('inputRef')
const inputId = useId()
const errorId = `${inputId}-error`
const successId = `${inputId}-success`

const isDesktop = ref(false)

const triggerLabel = computed(() => {
  if (desktopExpanded.value) {
    return submitting.value
      ? newsletterCopy.submittingLabel
      : newsletterCopy.submitLabel
  }
  return newsletterCopy.blogButton
})

const describedBy = computed(() => {
  if (errorMessage.value) {
    return errorId
  }
  if (successMessage.value) {
    return successId
  }
  return undefined
})

function syncBreakpoint(): void {
  if (!import.meta.client) {
    return
  }
  isDesktop.value = window.matchMedia('(min-width: 40rem)').matches
}

onMounted(() => {
  syncBreakpoint()
  const media = window.matchMedia('(min-width: 40rem)')
  const onChange = () => {
    syncBreakpoint()
    if (isDesktop.value) {
      modalOpen.value = false
    }
    else {
      desktopExpanded.value = false
    }
  }
  media.addEventListener('change', onChange)
  onUnmounted(() => {
    media.removeEventListener('change', onChange)
  })
})

watch(desktopExpanded, (expanded) => {
  if (!expanded) {
    return
  }
  nextTick(() => {
    inputRef.value?.focus()
  })
})

function expandDesktop(): void {
  clearFeedback()
  desktopExpanded.value = true
}

function onTriggerClick(event: MouseEvent): void {
  if (!isDesktop.value) {
    event.preventDefault()
    clearFeedback()
    modalOpen.value = true
    return
  }

  if (!desktopExpanded.value) {
    event.preventDefault()
    expandDesktop()
  }
}

function onModalClose(): void {
  modalOpen.value = false
}

async function onDesktopSubmit(): Promise<void> {
  if (!desktopExpanded.value || !isDesktop.value) {
    return
  }
  await subscribe()
}

function onDesktopKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && desktopExpanded.value && !submitting.value) {
    desktopExpanded.value = false
    clearFeedback()
  }
}

function onEmailInput(event: Event): void {
  email.value = (event.target as HTMLInputElement).value
}
</script>

<template>
  <div
    v-if="isEnabled"
    class="newsletter-control"
    data-testid="newsletter-subscribe-control"
  >
    <form
      class="newsletter-control__combo"
      :class="{
        'newsletter-control__combo--expanded': desktopExpanded,
        'newsletter-control__combo--instant': prefersReducedMotion,
      }"
      data-testid="newsletter-subscribe-combo"
      novalidate
      @submit.prevent="onDesktopSubmit"
      @keydown="onDesktopKeydown"
    >
      <div class="newsletter-control__field">
        <label
          class="sr-only"
          :for="inputId"
        >
          {{ newsletterCopy.emailLabel }}
        </label>
        <input
          :id="inputId"
          ref="inputRef"
          class="newsletter-control__input"
          data-testid="newsletter-email-input"
          type="email"
          name="email"
          autocomplete="email"
          inputmode="email"
          :placeholder="newsletterCopy.emailPlaceholder"
          :value="email"
          :disabled="submitting || !desktopExpanded"
          :tabindex="desktopExpanded ? 0 : -1"
          :aria-hidden="desktopExpanded ? undefined : true"
          :aria-invalid="errorMessage ? true : undefined"
          :aria-describedby="describedBy"
          @input="onEmailInput"
        >
      </div>

      <button
        type="submit"
        class="newsletter-control__trigger"
        data-testid="newsletter-subscribe-trigger"
        :aria-expanded="isDesktop ? desktopExpanded : modalOpen"
        :disabled="submitting && desktopExpanded"
        @click="onTriggerClick"
      >
        {{ triggerLabel }}
      </button>
    </form>

    <p
      v-if="desktopExpanded && errorMessage"
      :id="errorId"
      class="newsletter-control__feedback newsletter-control__feedback--error"
      role="alert"
      data-testid="newsletter-subscribe-error"
    >
      {{ errorMessage }}
    </p>

    <p
      v-else-if="desktopExpanded && successMessage"
      :id="successId"
      class="newsletter-control__feedback newsletter-control__feedback--success"
      role="status"
      data-testid="newsletter-subscribe-success"
    >
      {{ successMessage }}
    </p>

    <NewsletterSubscribeModal
      :open="modalOpen"
      :email="email"
      :submitting="submitting"
      :error-message="errorMessage"
      :success-message="successMessage"
      @update:open="modalOpen = $event"
      @update:email="email = $event"
      @submit="subscribe()"
      @close="onModalClose"
    />
  </div>
</template>

<style scoped lang="scss">
.newsletter-control {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-2);
  max-width: 100%;
}

.newsletter-control__combo {
  display: inline-flex;
  align-items: stretch;
  max-width: 100%;
  isolation: isolate;
}

.newsletter-control__field {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 0;
  opacity: 0;
  overflow: hidden;
  transform: translateX(0.75rem);
  pointer-events: none;
  transition:
    max-width 320ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 220ms ease,
    transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

.newsletter-control__combo--expanded .newsletter-control__field {
  max-width: 16.5rem;
  opacity: 1;
  transform: translateX(0);
  pointer-events: auto;
}

.newsletter-control__combo--instant .newsletter-control__field {
  transition: none;
}

.newsletter-control__input {
  display: block;
  width: 16.5rem;
  max-width: 100%;
  min-height: 2.75rem;
  padding: 0.55rem 0.95rem;
  color: var(--color-text);
  font: inherit;
  background-color: var(--color-bg);
  border: 1px solid var(--color-border);
  border-inline-end: 0;
  border-radius: 999px 0 0 999px;
  transition: border-color 220ms ease;
}

.newsletter-control__input::placeholder {
  color: var(--color-text-muted);
}

.newsletter-control__input:focus,
.newsletter-control__input:focus-visible {
  outline: none;
}

.newsletter-control__input:disabled {
  opacity: 1;
}

.newsletter-control__input[aria-invalid='true'] {
  border-color: color-mix(in srgb, var(--color-danger) 55%, var(--color-border));
}

.newsletter-control__trigger {
  position: relative;
  z-index: 1;
  flex: 0 0 auto;
  min-height: 2.75rem;
  padding: 0.55rem 1.2rem;
  color: var(--color-text);
  font: inherit;
  font-family: var(--font-display);
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  box-shadow: 0 0 0 0 transparent;
  transition:
    color 220ms ease,
    background-color 220ms ease,
    border-color 220ms ease,
    border-radius 280ms cubic-bezier(0.22, 1, 0.36, 1),
    filter 180ms ease,
    opacity 180ms ease;
}

.newsletter-control__combo--expanded .newsletter-control__trigger {
  color: var(--color-surface);
  background-color: var(--color-accent);
  border-color: var(--color-accent);
  border-radius: 0 999px 999px 0;
}

.newsletter-control__trigger:hover:not(:disabled) {
  border-color: var(--color-text-muted);
  background-color: var(--color-bg);
}

.newsletter-control__combo--expanded .newsletter-control__trigger:hover:not(:disabled) {
  border-color: var(--color-accent);
  background-color: var(--color-accent);
  filter: brightness(1.06);
}

.newsletter-control__trigger:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.newsletter-control__trigger:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

.newsletter-control__feedback {
  margin: 0;
  max-width: 22rem;
  text-align: end;
  font-size: 0.92rem;
  line-height: 1.45;
}

.newsletter-control__feedback--error {
  color: var(--color-danger);
}

.newsletter-control__feedback--success {
  color: var(--color-text-muted);
}

@media (max-width: 39.984rem) {
  .newsletter-control__field {
    display: none;
  }

  .newsletter-control__combo--expanded .newsletter-control__trigger {
    color: var(--color-text);
    background-color: var(--color-surface);
    border-color: var(--color-border);
    border-radius: 999px;
    filter: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .newsletter-control__field,
  .newsletter-control__trigger {
    transition: none;
  }
}
</style>
