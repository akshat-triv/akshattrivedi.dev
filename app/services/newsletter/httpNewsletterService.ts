import type {
  NewsletterService,
  NewsletterServiceErrorCode,
  NewsletterSubscribeResult,
  NewsletterUnsubscribeResult,
} from '../../types/newsletter'
import {
  isNewsletterUnsubscribeToken,
  isValidNewsletterEmail,
  normalizeNewsletterEmail,
  NewsletterServiceError,
  isNewsletterServiceError,
} from './newsletterService'

export interface HttpNewsletterServiceOptions {
  /** Edge Function base, e.g. `…/functions/v1/newsletter`. */
  baseUrl: string
  /** Publishable anon key. Sent as `apikey` (and Bearer). */
  anonKey?: string
  timeoutMs?: number
  fetch?: typeof fetch
}

const DEFAULT_TIMEOUT_MS = 12_000

interface ErrorBody {
  error?: unknown
  message?: unknown
}

/**
 * HTTP adapter for the owner-deployed newsletter Edge Function.
 */
export function createHttpNewsletterService(
  options: HttpNewsletterServiceOptions,
): NewsletterService {
  const baseUrl = normalizeNewsletterApiBaseUrl(options.baseUrl)
  if (!baseUrl) {
    throw new Error('createHttpNewsletterService requires a non-empty baseUrl.')
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const fetchImpl = options.fetch ?? globalThis.fetch.bind(globalThis)
  const anonKey = options.anonKey?.trim() || undefined

  async function requestJson(
    method: 'POST',
    path: string,
    body?: unknown,
  ): Promise<{ status: number, data: unknown }> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const headers: Record<string, string> = {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      }

      if (anonKey) {
        headers.apikey = anonKey
        headers.Authorization = `Bearer ${anonKey}`
      }

      const response = await fetchImpl(joinApiPath(baseUrl, path), {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
        cache: 'no-store',
      })

      const text = await response.text()
      let data: unknown = null
      if (text.length > 0) {
        try {
          data = JSON.parse(text) as unknown
        }
        catch {
          throw new NewsletterServiceError({
            code: 'unavailable',
            message: 'The newsletter service returned invalid JSON.',
          })
        }
      }

      if (!response.ok) {
        throw mapHttpError(response.status, data, response.headers)
      }

      return { status: response.status, data }
    }
    catch (error) {
      if (isNewsletterServiceError(error)) {
        throw error
      }

      if (isAbortError(error)) {
        throw new NewsletterServiceError({
          code: 'timeout',
          message: 'The newsletter service request timed out.',
        })
      }

      throw new NewsletterServiceError({
        code: 'unavailable',
        message: 'The newsletter service is temporarily unavailable.',
      })
    }
    finally {
      clearTimeout(timer)
    }
  }

  return {
    async subscribe(email: string): Promise<NewsletterSubscribeResult> {
      if (!isValidNewsletterEmail(email)) {
        throw new NewsletterServiceError({
          code: 'invalid_request',
          message: 'Enter a valid email address.',
        })
      }

      const { data } = await requestJson('POST', '/api/subscribe', {
        email: normalizeNewsletterEmail(email),
      })

      if (!data || typeof data !== 'object') {
        throw new NewsletterServiceError({
          code: 'unavailable',
          message: 'The newsletter service returned invalid data.',
        })
      }

      const row = data as { status?: unknown, message?: unknown }
      if (row.status !== 'subscribed') {
        throw new NewsletterServiceError({
          code: 'unavailable',
          message: 'The newsletter service returned an unexpected status.',
        })
      }

      return {
        status: 'subscribed',
        message: typeof row.message === 'string' && row.message.trim()
          ? row.message
          : 'You are subscribed to new article notifications.',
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

      const { data } = await requestJson('POST', '/api/unsubscribe', {
        token: trimmed,
      })

      if (!data || typeof data !== 'object') {
        throw new NewsletterServiceError({
          code: 'unavailable',
          message: 'The newsletter service returned invalid data.',
        })
      }

      const row = data as { status?: unknown, message?: unknown }
      if (row.status !== 'unsubscribed') {
        throw new NewsletterServiceError({
          code: 'unavailable',
          message: 'The newsletter service returned an unexpected status.',
        })
      }

      return {
        status: 'unsubscribed',
        message: typeof row.message === 'string' && row.message.trim()
          ? row.message
          : 'You are unsubscribed from article notifications.',
      }
    },
  }
}

export function normalizeNewsletterApiBaseUrl(value: unknown): string {
  if (typeof value !== 'string') {
    return ''
  }
  return value.trim().replace(/\/+$/, '')
}

function joinApiPath(baseUrl: string, path: string): string {
  const suffix = path.startsWith('/') ? path : `/${path}`
  return `${baseUrl}${suffix}`
}

function mapHttpError(
  status: number,
  data: unknown,
  headers: Headers,
): NewsletterServiceError {
  const body = (data && typeof data === 'object' ? data : {}) as ErrorBody
  const remoteCode = typeof body.error === 'string' ? body.error : undefined
  const message = typeof body.message === 'string' && body.message.trim()
    ? body.message
    : defaultMessageForStatus(status)

  return new NewsletterServiceError({
    code: mapErrorCode(status, remoteCode),
    message,
    retryAfterMs: parseRetryAfterMs(headers.get('Retry-After')),
  })
}

function mapErrorCode(
  status: number,
  remoteCode: string | undefined,
): NewsletterServiceErrorCode {
  if (remoteCode === 'invalid_token') {
    return 'invalid_token'
  }
  if (remoteCode === 'invalid_request' || remoteCode === 'invalid_email') {
    return 'invalid_request'
  }
  if (remoteCode === 'rate_limited') {
    return 'rate_limited'
  }
  if (remoteCode === 'unavailable') {
    return 'unavailable'
  }

  if (status === 400 || status === 404 || status === 422) {
    return status === 404 ? 'invalid_token' : 'invalid_request'
  }
  if (status === 429) {
    return 'rate_limited'
  }

  return 'unavailable'
}

function defaultMessageForStatus(status: number): string {
  if (status === 400 || status === 422) {
    return 'Enter a valid email address.'
  }
  if (status === 404) {
    return 'This unsubscribe link is invalid or has expired. No changes were made.'
  }
  if (status === 429) {
    return 'Too many attempts. Please wait and try again.'
  }
  return 'The newsletter service is temporarily unavailable.'
}

function parseRetryAfterMs(value: string | null): number | undefined {
  if (!value) {
    return undefined
  }
  const asNumber = Number(value)
  if (Number.isFinite(asNumber) && asNumber >= 0) {
    return Math.round(asNumber * 1000)
  }
  const asDate = Date.parse(value)
  if (!Number.isNaN(asDate)) {
    return Math.max(0, asDate - Date.now())
  }
  return undefined
}

function isAbortError(error: unknown): boolean {
  return Boolean(
    error
    && typeof error === 'object'
    && 'name' in error
    && (error as { name?: string }).name === 'AbortError',
  )
}
