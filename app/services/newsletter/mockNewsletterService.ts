import type {
  NewsletterService,
  NewsletterSubscribeResult,
  NewsletterUnsubscribeResult,
} from '../../types/newsletter'
import {
  isNewsletterUnsubscribeToken,
  isValidNewsletterEmail,
  normalizeNewsletterEmail,
  NewsletterServiceError,
} from './newsletterService'

export interface MockNewsletterServiceOptions {
  /** Fail subscribe with this error (after validation). */
  subscribeError?: NewsletterServiceError
  /** Fail unsubscribe with this error (after token shape check). */
  unsubscribeError?: NewsletterServiceError
  /** Seed emails that are already active (case-insensitive). */
  activeEmails?: string[]
}

/**
 * In-memory newsletter adapter for tests and local UI without a live function.
 */
export function createMockNewsletterService(
  options: MockNewsletterServiceOptions = {},
): NewsletterService {
  const active = new Set(
    (options.activeEmails ?? []).map(email => normalizeNewsletterEmail(email)),
  )
  const tokens = new Map<string, string>()

  return {
    async subscribe(email: string): Promise<NewsletterSubscribeResult> {
      if (!isValidNewsletterEmail(email)) {
        throw new NewsletterServiceError({
          code: 'invalid_request',
          message: 'Enter a valid email address.',
        })
      }

      if (options.subscribeError) {
        throw options.subscribeError
      }

      const normalized = normalizeNewsletterEmail(email)
      active.add(normalized)

      return {
        status: 'subscribed',
        message: 'You are subscribed to new article notifications.',
      }
    },

    async unsubscribe(token: string): Promise<NewsletterUnsubscribeResult> {
      const trimmed = token.trim()
      if (!isNewsletterUnsubscribeToken(trimmed)) {
        throw new NewsletterServiceError({
          code: 'invalid_token',
          message: 'Unsubscribe token is invalid.',
        })
      }

      if (options.unsubscribeError) {
        throw options.unsubscribeError
      }

      const email = tokens.get(trimmed)
      if (email) {
        active.delete(email)
      }

      return {
        status: 'unsubscribed',
        message: 'You are unsubscribed from article notifications.',
      }
    },
  }
}
