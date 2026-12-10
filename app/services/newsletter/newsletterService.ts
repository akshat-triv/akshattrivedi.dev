import type {
  NewsletterServiceErrorCode,
  NewsletterServiceErrorOptions,
} from '../../types/newsletter'

export type {
  NewsletterService,
  NewsletterSubscribeResult,
  NewsletterUnsubscribeResult,
} from '../../types/newsletter'

export class NewsletterServiceError extends Error {
  readonly code: NewsletterServiceErrorCode
  readonly retryAfterMs?: number

  constructor(options: NewsletterServiceErrorOptions) {
    super(options.message)
    this.name = 'NewsletterServiceError'
    this.code = options.code
    this.retryAfterMs = options.retryAfterMs
  }
}

export function isNewsletterServiceError(
  error: unknown,
): error is NewsletterServiceError {
  return error instanceof NewsletterServiceError
}

export function newsletterServiceErrorMessage(error: unknown): string {
  if (isNewsletterServiceError(error)) {
    switch (error.code) {
      case 'invalid_token':
        return 'This unsubscribe link is invalid or has expired. No changes were made.'
      case 'invalid_request':
        return error.message || 'That request was invalid.'
      case 'rate_limited':
        return error.retryAfterMs
          ? `Too many attempts. Try again in ${Math.ceil(error.retryAfterMs / 1000)}s.`
          : 'Too many attempts. Please wait and try again.'
      case 'timeout':
        return 'The request timed out. Please try again.'
      case 'unavailable':
      default:
        return 'Newsletter is temporarily unavailable.'
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'Something went wrong with the newsletter request.'
}

/** Basic email shape aligned with the Edge Function normalize rules. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normalizeNewsletterEmail(raw: string): string {
  return raw.trim().toLowerCase()
}

export function isValidNewsletterEmail(raw: string): boolean {
  const email = normalizeNewsletterEmail(raw)
  if (!email || email.length > 320 || /\s/.test(raw.trim())) {
    return false
  }
  return EMAIL_RE.test(email)
}

const UUID_RE
  = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function isNewsletterUnsubscribeToken(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value.trim())
}
