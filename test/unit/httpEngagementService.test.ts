import { describe, expect, it, vi } from 'vitest'
import type { EngagementServiceError } from '../../app/services/engagement/engagementService'
import { createHttpEngagementService } from '../../app/services/engagement/httpEngagementService'

const SAMPLE_ENGAGEMENT = {
  slug: 'building-reliable-vue-applications',
  claps: 3,
  commentCount: 1,
  comments: [],
  page: 1,
  pageSize: 20,
  total: 1,
  hasMore: false,
}

function jsonResponse(data: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(data), {
    status: init.status ?? 200,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  })
}

describe('createHttpEngagementService', () => {
  it('GETs engagement with anon headers and encoded article slug', async () => {
    const fetchMock = vi.fn(async () => jsonResponse(SAMPLE_ENGAGEMENT))

    const service = createHttpEngagementService({
      baseUrl: 'https://example.supabase.co/functions/v1/article-engagement/',
      anonKey: 'anon-test-key',
      fetch: fetchMock as typeof fetch,
    })

    await expect(
      service.getEngagement('/blog/building-reliable-vue-applications'),
    ).resolves.toMatchObject({
      slug: 'building-reliable-vue-applications',
      claps: 3,
      commentCount: 1,
    })

    const [url, init] = fetchMock.mock.calls[0]!
    expect(String(url)).toContain(
      '/api/articles/building-reliable-vue-applications/engagement',
    )
    expect(init?.headers).toMatchObject({
      Authorization: 'Bearer anon-test-key',
      apikey: 'anon-test-key',
      Accept: 'application/json',
    })
    expect(init?.cache).toBe('no-store')
  })

  it('PUTs clap with the user access token', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({
      slug: 'building-reliable-vue-applications',
      claps: 4,
      clapped: true,
    }))

    const service = createHttpEngagementService({
      baseUrl: 'https://example.supabase.co/functions/v1/article-engagement',
      anonKey: 'anon-test-key',
      fetch: fetchMock as typeof fetch,
    })

    await expect(
      service.setClap('/blog/building-reliable-vue-applications', true, 'user.jwt.token'),
    ).resolves.toEqual({
      slug: 'building-reliable-vue-applications',
      claps: 4,
      clapped: true,
    })

    const [, init] = fetchMock.mock.calls[0]!
    expect(init?.method).toBe('PUT')
    expect(init?.headers).toMatchObject({
      'Authorization': 'Bearer user.jwt.token',
      'apikey': 'anon-test-key',
      'Content-Type': 'application/json',
    })
    expect(JSON.parse(String(init?.body))).toEqual({ clapped: true })
  })

  it('maps 401 to unauthorized', async () => {
    const service = createHttpEngagementService({
      baseUrl: 'https://example.supabase.co/functions/v1/article-engagement',
      fetch: vi.fn(async () => jsonResponse(
        { error: 'unauthorized', message: 'Sign in required.' },
        { status: 401 },
      )) as typeof fetch,
    })

    await expect(
      service.getMyClap('x', 'user.jwt.token'),
    ).rejects.toMatchObject({
      name: 'EngagementServiceError',
      code: 'unauthorized',
    } satisfies Partial<EngagementServiceError>)
  })

  it('POSTs a comment body with the user access token', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({
      comment: {
        id: 'c1',
        body: 'Hello',
        createdAt: '2026-12-06T00:00:00.000Z',
        updatedAt: null,
        author: { displayName: 'Ada', avatarUrl: null },
        isMine: true,
      },
    }, { status: 201 }))

    const service = createHttpEngagementService({
      baseUrl: 'https://example.supabase.co/functions/v1/article-engagement',
      anonKey: 'anon-test-key',
      fetch: fetchMock as typeof fetch,
    })

    await expect(
      service.createComment('demo', 'Hello', 'user.jwt.token'),
    ).resolves.toMatchObject({
      id: 'c1',
      body: 'Hello',
      isMine: true,
    })

    const [url, init] = fetchMock.mock.calls[0]!
    expect(String(url)).toContain('/api/articles/demo/comments')
    expect(init?.method).toBe('POST')
    expect(JSON.parse(String(init?.body))).toEqual({ body: 'Hello' })
  })
})
