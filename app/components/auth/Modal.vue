<script setup lang="ts">
import { newsletterCopy } from '~/data/newsletter'
import type { AuthIntentKind } from '~/utils/authIntent'
import { PRIVACY_POLICY_PATH } from '~/utils/legalDocuments'

const {
  authModalOpen,
  authModalContext,
  authError,
  signingIn,
  providers,
  isConfigured,
  beginSignIn,
  closeAuthModal,
  clearError,
} = useAuth()

const { isEnabled: newsletterEnabled } = useNewsletter()

const dialogRef = useTemplateRef<HTMLDialogElement>('dialogRef')
const titleId = useId()
const descriptionId = useId()
const newsletterOptInId = useId()
const subscribeNewsletter = ref(true)

const heading = computed(() => {
  switch (authModalContext.value.kind as AuthIntentKind) {
    case 'clap':
      return 'Sign in to like'
    case 'comment':
      return 'Sign in to join the discussion'
    default:
      return 'Sign up'
  }
})

const explanation = computed(() => {
  switch (authModalContext.value.kind as AuthIntentKind) {
    case 'clap':
      return 'Sign in with Google to like this article. Continuing creates an account if you do not already have one.'
    case 'comment':
      return 'Sign in with Google to join the discussion. Continuing creates an account if you do not already have one.'
    default:
      return 'Continue with Google to create an account or sign in. Your display name and profile picture from Google may appear publicly next to comments.'
  }
})

watch(authModalOpen, (isOpen) => {
  const dialog = dialogRef.value
  if (!dialog) {
    return
  }

  if (isOpen) {
    subscribeNewsletter.value = true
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
  if (authModalOpen.value && dialogRef.value && !dialogRef.value.open) {
    dialogRef.value.showModal()
  }
})

function close() {
  clearError()
  closeAuthModal()
}

function onDialogClose() {
  closeAuthModal()
}

function onBackdropClick(event: MouseEvent) {
  if (event.target === dialogRef.value && !signingIn.value) {
    close()
  }
}

async function onProviderClick(providerId: string) {
  await beginSignIn({
    provider: providerId,
    intent: {
      kind: authModalContext.value.kind,
      path: authModalContext.value.path,
      articleId: authModalContext.value.articleId,
    },
    subscribeNewsletter: newsletterEnabled.value && subscribeNewsletter.value,
  })
}

function onPrivacyClick(event: MouseEvent) {
  if (signingIn.value) {
    event.preventDefault()
    return
  }

  close()
}
</script>

<template>
  <dialog
    ref="dialogRef"
    class="auth-modal"
    data-testid="auth-modal"
    :aria-labelledby="titleId"
    :aria-describedby="descriptionId"
    @close="onDialogClose"
    @click="onBackdropClick"
  >
    <div class="auth-modal__panel">
      <header class="auth-modal__header">
        <h2
          :id="titleId"
          class="auth-modal__title"
          data-testid="auth-modal-title"
        >
          {{ heading }}
        </h2>

        <button
          type="button"
          class="auth-modal__close"
          aria-label="Close sign-in dialog"
          :disabled="signingIn"
          @click="close"
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <div class="auth-modal__body">
        <p
          :id="descriptionId"
          class="auth-modal__explanation"
        >
          {{ explanation }}
        </p>

        <p
          v-if="!isConfigured"
          class="auth-modal__error"
          role="alert"
          data-testid="auth-modal-unconfigured"
        >
          Sign-in is not configured in this environment.
        </p>

        <p
          v-else-if="authError"
          class="auth-modal__error"
          role="alert"
          data-testid="auth-modal-error"
        >
          {{ authError }}
        </p>

        <label
          v-if="newsletterEnabled"
          class="auth-modal__newsletter"
          :for="newsletterOptInId"
          data-testid="auth-newsletter-opt-in"
        >
          <input
            :id="newsletterOptInId"
            v-model="subscribeNewsletter"
            type="checkbox"
            class="auth-modal__newsletter-input"
            data-testid="auth-newsletter-opt-in-input"
            :disabled="signingIn || !isConfigured"
          >
          <span class="auth-modal__newsletter-label">
            {{ newsletterCopy.authOptInLabel }}
          </span>
        </label>

        <div class="auth-modal__providers">
          <button
            v-for="provider in providers"
            :key="provider.id"
            type="button"
            class="auth-modal__provider"
            data-testid="auth-provider-google"
            :disabled="signingIn || !isConfigured"
            @click="onProviderClick(provider.id)"
          >
            <svg
              v-if="provider.id === 'google' && !signingIn"
              class="auth-modal__provider-icon"
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
            >
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>{{ signingIn ? 'Redirecting…' : provider.label }}</span>
          </button>
        </div>

        <p class="auth-modal__privacy">
          <NuxtLink
            :to="PRIVACY_POLICY_PATH"
            class="auth-modal__privacy-link"
            data-testid="auth-modal-privacy"
            :aria-disabled="signingIn || undefined"
            :tabindex="signingIn ? -1 : undefined"
            @click="onPrivacyClick"
          >
            Privacy Policy
          </NuxtLink>
        </p>
      </div>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
.auth-modal {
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

.auth-modal::backdrop {
  background-color: color-mix(in srgb, var(--color-bg) 72%, transparent);
  backdrop-filter: blur(10px);
}

.auth-modal__panel {
  display: flex;
  flex-direction: column;
}

.auth-modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-block-end: 1px solid var(--color-border);
}

.auth-modal__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 600;
}

.auth-modal__close {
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

.auth-modal__close:hover:not(:disabled) {
  color: var(--color-text);
  background-color: var(--color-accent-muted);
}

.auth-modal__close:disabled {
  opacity: 0.6;
}

.auth-modal__body {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
}

.auth-modal__explanation {
  margin: 0;
  color: var(--color-text-muted);
  line-height: 1.6;
}

.auth-modal__error {
  margin: 0;
  padding: var(--space-3);
  border: 1px solid color-mix(in srgb, var(--color-danger) 35%, var(--color-border));
  border-radius: var(--radius-md);
  background-color: color-mix(in srgb, var(--color-danger) 8%, var(--color-surface));
  color: var(--color-text);
  line-height: 1.5;
}

.auth-modal__newsletter {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.95rem;
  line-height: 1.45;
  cursor: pointer;
}

.auth-modal__newsletter-input {
  flex-shrink: 0;
  inline-size: 1.1rem;
  block-size: 1.1rem;
  margin-block-start: 0.15rem;
  accent-color: var(--color-accent);
}

.auth-modal__newsletter-input:disabled {
  cursor: not-allowed;
}

.auth-modal__newsletter-label {
  color: var(--color-text);
}

.auth-modal__providers {
  display: grid;
  gap: var(--space-3);
}

.auth-modal__provider {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  min-block-size: 2.75rem;
  padding-inline: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  /* Neutral control: keep Google "G" mark colors unchanged; label uses theme text. */
  background-color: var(--color-surface);
  color: var(--color-text);
  font-weight: 600;
  transition:
    background-color var(--motion-duration) var(--motion-ease),
    border-color var(--motion-duration) var(--motion-ease);
}

.auth-modal__provider-icon {
  flex-shrink: 0;
  inline-size: 1.15rem;
  block-size: 1.15rem;
}

.auth-modal__provider:hover:not(:disabled) {
  border-color: var(--color-text-muted);
  background-color: var(--color-bg);
}

.auth-modal__provider:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.auth-modal__privacy {
  margin: 0;
  text-align: center;
}

.auth-modal__privacy-link {
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  font-size: 0.95rem;
  text-decoration: underline;
  text-decoration-thickness: 0.08em;
  text-underline-offset: 0.18em;
}

.auth-modal__privacy-link:hover:not([aria-disabled='true']) {
  color: var(--color-link);
}

.auth-modal__privacy-link[aria-disabled='true'] {
  pointer-events: none;
  opacity: 0.7;
}
</style>
