<script setup lang="ts">
import { toPublicPagePath } from '~/utils/normalizePageUrl'

const { completeOAuthCallback, authError, ready, isConfigured } = useAuth()

usePageSeo({
  title: 'Signing in',
  description: 'Completing sign-in for Akshat Trivedi website.',
  path: '/auth/callback',
  robots: 'noindex, nofollow',
})

const statusMessage = ref('Completing sign-in…')
const hasFailed = ref(false)
const finished = ref(false)

onMounted(async () => {
  // Wait briefly for the client plugin to restore or mark auth as ready.
  const started = Date.now()
  while (!ready.value && Date.now() - started < 4000) {
    await new Promise(resolve => setTimeout(resolve, 25))
  }

  if (!isConfigured.value) {
    hasFailed.value = true
    statusMessage.value = 'Sign-in is not configured in this environment.'
    finished.value = true
    return
  }

  const result = await completeOAuthCallback()
  finished.value = true

  if (!result.ok) {
    hasFailed.value = true
    statusMessage.value = result.message
      || authError.value
      || 'Sign-in could not be completed.'
  }
  else {
    statusMessage.value = 'Signed in. Redirecting…'
  }

  await navigateTo(toPublicPagePath(result.path), { replace: true })
})
</script>

<template>
  <section
    class="auth-callback"
    aria-live="polite"
    data-testid="auth-callback"
  >
    <h1 class="auth-callback__title">
      {{ hasFailed ? 'Sign-in issue' : 'Signing in' }}
    </h1>
    <p class="auth-callback__message">
      {{ statusMessage }}
    </p>
    <p
      v-if="hasFailed && finished"
      class="auth-callback__hint"
    >
      You can return to the
      <NuxtLink to="/">
        home page
      </NuxtLink>
      and try again.
    </p>
  </section>
</template>

<style scoped lang="scss">
.auth-callback {
  max-width: 36rem;
  margin-inline: auto;
  padding-block: var(--space-8);
  padding-inline: var(--space-4);
  text-align: center;
}

.auth-callback__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 2vw + 1rem, 2rem);
  font-weight: 600;
  color: var(--color-text);
}

.auth-callback__message,
.auth-callback__hint {
  margin-block-start: var(--space-4);
  color: var(--color-text-muted);
  line-height: 1.6;
}

.auth-callback__hint a {
  color: var(--color-link);
  text-decoration-thickness: 0.08em;
  text-underline-offset: 0.18em;
}
</style>
