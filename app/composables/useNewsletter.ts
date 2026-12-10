import { newsletterCopy } from '~/data/newsletter'
import type { NewsletterService } from '~/services/newsletter/newsletterService'
import {
  isValidNewsletterEmail,
  newsletterServiceErrorMessage,
  normalizeNewsletterEmail,
} from '~/services/newsletter/newsletterService'
import {
  createHttpNewsletterService,
  normalizeNewsletterApiBaseUrl,
} from '~/services/newsletter/httpNewsletterService'
import { createMockNewsletterService } from '~/services/newsletter/mockNewsletterService'
import { resolvePublishableAnonKey } from '~/utils/supabaseConfig'

export interface UseNewsletterOptions {
  /** Test seam: inject a service instead of HTTP/mock resolution. */
  service?: NewsletterService
}

/**
 * Client-side newsletter subscribe state for Contact and blog controls.
 * UI should render only when `isEnabled` is true (API base URL set, or injected service).
 */
export function useNewsletter(options: UseNewsletterOptions = {}) {
  const runtimeConfig = useRuntimeConfig()

  const email = ref('')
  const submitting = ref(false)
  const success = ref(false)
  const validationError = ref<string | null>(null)
  const serverError = ref<string | null>(null)

  const baseUrl = computed(() =>
    normalizeNewsletterApiBaseUrl(runtimeConfig.public.newsletterApiBaseUrl),
  )

  const isEnabled = computed(() => {
    if (options.service) {
      return true
    }
    return baseUrl.value.length > 0
  })

  const service = computed((): NewsletterService => {
    if (options.service) {
      return options.service
    }

    if (baseUrl.value) {
      return createHttpNewsletterService({
        baseUrl: baseUrl.value,
        anonKey: resolvePublishableAnonKey(runtimeConfig.public) || undefined,
      })
    }

    return createMockNewsletterService()
  })

  const errorMessage = computed(
    () => validationError.value ?? serverError.value,
  )

  const successMessage = computed(() =>
    success.value ? newsletterCopy.success : null,
  )

  function clearFeedback(): void {
    validationError.value = null
    serverError.value = null
    success.value = false
  }

  function reset(): void {
    email.value = ''
    submitting.value = false
    clearFeedback()
  }

  async function subscribe(rawEmail?: string): Promise<boolean> {
    if (!isEnabled.value || submitting.value) {
      return false
    }

    const candidate = rawEmail ?? email.value
    clearFeedback()

    const trimmed = candidate.trim()
    if (!trimmed) {
      validationError.value = newsletterCopy.emptyEmail
      return false
    }

    if (!isValidNewsletterEmail(trimmed)) {
      validationError.value = newsletterCopy.invalidEmail
      return false
    }

    submitting.value = true
    try {
      await service.value.subscribe(normalizeNewsletterEmail(trimmed))
      email.value = ''
      success.value = true
      return true
    }
    catch (error) {
      serverError.value = newsletterServiceErrorMessage(error)
      return false
    }
    finally {
      submitting.value = false
    }
  }

  return {
    email,
    submitting,
    success,
    validationError,
    serverError,
    errorMessage,
    successMessage,
    isEnabled,
    subscribe,
    clearFeedback,
    reset,
  }
}
