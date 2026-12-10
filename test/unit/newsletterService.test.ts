import { describe, expect, it } from 'vitest'
import {
  isValidNewsletterEmail,
  normalizeNewsletterEmail,
  newsletterServiceErrorMessage,
  NewsletterServiceError,
} from '../../app/services/newsletter/newsletterService'
import { createMockNewsletterService } from '../../app/services/newsletter/mockNewsletterService'

describe('newsletter email helpers', () => {
  it('normalizes and validates basic email shapes', () => {
    expect(normalizeNewsletterEmail('  Alex@Example.COM ')).toBe('alex@example.com')
    expect(isValidNewsletterEmail('alex@example.com')).toBe(true)
    expect(isValidNewsletterEmail('  alex@example.com ')).toBe(true)
    expect(isValidNewsletterEmail('')).toBe(false)
    expect(isValidNewsletterEmail('not-an-email')).toBe(false)
    expect(isValidNewsletterEmail('missing-domain@')).toBe(false)
    expect(isValidNewsletterEmail('@missing-local.com')).toBe(false)
  })
})

describe('createMockNewsletterService', () => {
  it('subscribes valid emails and rejects invalid ones', async () => {
    const service = createMockNewsletterService()

    await expect(service.subscribe('reader@example.com')).resolves.toMatchObject({
      status: 'subscribed',
    })

    await expect(service.subscribe('bad')).rejects.toMatchObject({
      name: 'NewsletterServiceError',
      code: 'invalid_request',
    })
  })

  it('can surface configured subscribe failures', async () => {
    const service = createMockNewsletterService({
      subscribeError: new NewsletterServiceError({
        code: 'rate_limited',
        message: 'Too many attempts.',
        retryAfterMs: 5000,
      }),
    })

    await expect(service.subscribe('reader@example.com')).rejects.toMatchObject({
      code: 'rate_limited',
    })

    expect(newsletterServiceErrorMessage(new NewsletterServiceError({
      code: 'rate_limited',
      message: 'Too many attempts.',
      retryAfterMs: 5000,
    }))).toMatch(/5s/)
  })
})
