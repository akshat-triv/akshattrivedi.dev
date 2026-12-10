<script setup lang="ts">
import { createHttpNewsletterService } from '~/services/newsletter/httpNewsletterService'
import {
  isNewsletterUnsubscribeToken,
  newsletterServiceErrorMessage,
} from '~/services/newsletter/newsletterService'
import { resolvePublishableAnonKey } from '~/utils/supabaseConfig'
import {
  PRIVACY_POLICY_PATH,
  TERMS_OF_USE_PATH,
} from '~/utils/legalDocuments'

usePageSeo({
  title: 'Unsubscribe',
  description: 'Unsubscribe from article notification emails.',
  path: '/newsletter/unsubscribe',
  robots: 'noindex, nofollow',
})

type PageState = 'loading' | 'success' | 'invalid' | 'unavailable' | 'error'

const runtimeConfig = useRuntimeConfig()
const route = useRoute()

const state = ref<PageState>('loading')
const message = ref('Unsubscribing…')

const title = computed(() => {
  switch (state.value) {
    case 'success':
      return 'Unsubscribed'
    case 'invalid':
      return 'Unsubscribe unavailable'
    case 'unavailable':
      return 'Newsletter unavailable'
    case 'error':
      return 'Something went wrong'
    default:
      return 'Unsubscribe'
  }
})

onMounted(async () => {
  const rawToken = Array.isArray(route.query.token)
    ? route.query.token[0]
    : route.query.token

  if (!isNewsletterUnsubscribeToken(rawToken)) {
    state.value = 'invalid'
    message.value = 'This unsubscribe link is invalid or has expired. No changes were made.'
    return
  }

  const baseUrl = String(runtimeConfig.public.newsletterApiBaseUrl || '').trim()
  if (!baseUrl) {
    state.value = 'unavailable'
    message.value = 'Newsletter is not configured in this environment. No changes were made.'
    return
  }

  try {
    const service = createHttpNewsletterService({
      baseUrl,
      anonKey: resolvePublishableAnonKey(runtimeConfig.public),
    })
    await service.unsubscribe(rawToken)
    state.value = 'success'
    message.value = 'You will no longer receive article notification emails from akshattrivedi.dev.'
  }
  catch (error) {
    const code = error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code)
      : ''
    if (code === 'invalid_token' || code === 'invalid_request') {
      state.value = 'invalid'
    }
    else if (code === 'unavailable' || code === 'timeout') {
      state.value = 'unavailable'
    }
    else {
      state.value = 'error'
    }
    message.value = newsletterServiceErrorMessage(error)
  }
})
</script>

<template>
  <section
    class="newsletter-unsubscribe"
    aria-live="polite"
    data-testid="newsletter-unsubscribe"
  >
    <h1 class="newsletter-unsubscribe__title">
      {{ title }}
    </h1>
    <p class="newsletter-unsubscribe__message">
      {{ message }}
    </p>
    <p class="newsletter-unsubscribe__links">
      <NuxtLink to="/">
        Home
      </NuxtLink>
      <span aria-hidden="true">·</span>
      <NuxtLink :to="PRIVACY_POLICY_PATH">
        Privacy Policy
      </NuxtLink>
      <span aria-hidden="true">·</span>
      <NuxtLink :to="TERMS_OF_USE_PATH">
        Terms of Use
      </NuxtLink>
    </p>
  </section>
</template>

<style scoped lang="scss">
.newsletter-unsubscribe {
  max-width: 36rem;
  margin-inline: auto;
  padding-block: var(--space-8);
  padding-inline: var(--space-4);
  text-align: center;
}

.newsletter-unsubscribe__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 2vw + 1rem, 2rem);
  font-weight: 600;
  color: var(--color-text);
}

.newsletter-unsubscribe__message {
  margin-block-start: var(--space-4);
  color: var(--color-text-muted);
  line-height: 1.6;
}

.newsletter-unsubscribe__links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2);
  margin-block-start: var(--space-6);
  color: var(--color-text-muted);
  font-size: 0.9rem;
  line-height: 1.5;
}

.newsletter-unsubscribe__links a {
  color: var(--color-link);
  text-decoration-thickness: 0.08em;
  text-underline-offset: 0.18em;
}
</style>
