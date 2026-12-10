import { describe, expect, it, vi } from 'vitest'
import { createHttpNewsletterService } from '../../app/services/newsletter/httpNewsletterService'

function jsonResponse(data: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(data), {
    status: init.status ?? 200,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  })
}

describe('createHttpNewsletterService', () => {
  it('POSTs subscribe with anon headers and normalized email', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({
      status: 'subscribed',
      message: 'You are subscribed to new article notifications.',
    }))

    const service = createHttpNewsletterService({
      baseUrl: 'https://example.supabase.co/functions/v1/newsletter/',
      anonKey: 'anon-test-key',
      fetch: fetchMock as typeof fetch,
    })

    await expect(service.subscribe('  Reader@Example.com ')).resolves.toEqual({
      status: 'subscribed',
      message: 'You are subscribed to new article notifications.',
    })

    const [url, init] = fetchMock.mock.calls[0]!
    expect(String(url)).toBe(
      'https://example.supabase.co/functions/v1/newsletter/api/subscribe',
    )
    expect(init?.method).toBe('POST')
    expect(init?.headers).toMatchObject({
      'Authorization': 'Bearer anon-test-key',
      'apikey': 'anon-test-key',
      'Content-Type': 'application/json',
    })
    expect(JSON.parse(String(init?.body))).toEqual({
      email: 'reader@example.com',
    })
  })

  it('maps invalid_email responses to invalid_request', async () => {
    const service = createHttpNewsletterService({
      baseUrl: 'https://example.supabase.co/functions/v1/newsletter',
      fetch: vi.fn(async () => jsonResponse(
        { error: 'invalid_email', message: 'Enter a valid email address.' },
        { status: 400 },
      )) as typeof fetch,
    })

    await expect(service.subscribe('reader@example.com')).rejects.toMatchObject({
      name: 'NewsletterServiceError',
      code: 'invalid_request',
    })
  })

  it('POSTs unsubscribe with a valid token', async () => {
    const token = '11111111-1111-4111-8111-111111111111'
    const fetchMock = vi.fn(async () => jsonResponse({
      status: 'unsubscribed',
      message: 'You are unsubscribed from article notifications.',
    }))

    const service = createHttpNewsletterService({
      baseUrl: 'https://example.supabase.co/functions/v1/newsletter',
      anonKey: 'anon-test-key',
      fetch: fetchMock as typeof fetch,
    })

    await expect(service.unsubscribe(token)).resolves.toMatchObject({
      status: 'unsubscribed',
    })

    const [url, init] = fetchMock.mock.calls[0]!
    expect(String(url)).toContain('/api/unsubscribe')
    expect(JSON.parse(String(init?.body))).toEqual({ token })
  })
})
