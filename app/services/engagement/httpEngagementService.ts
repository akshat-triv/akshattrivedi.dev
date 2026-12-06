import type {
  ArticleEngagement,
  ClapMutationResult,
  EngagementService,
  EngagementServiceErrorCode,
  GetEngagementOptions,
  PublicComment,
} from '../../types/engagement'
import { COMMENT_MAX_LENGTH } from '../../types/engagement'
import { encodeEngagementSlugParam, toEngagementSlug } from '../../utils/engagementSlug'
import {
  EngagementServiceError,
  isEngagementServiceError,
} from './engagementService'

export interface HttpEngagementServiceOptions {
  /** Edge Function base, e.g. `…/functions/v1/article-engagement`. */
  baseUrl: string
  /** Publishable anon key. Sent as `apikey` (and Bearer when no user token). */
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
 * HTTP adapter for the owner-deployed article-engagement Edge Function.
 */
export function createHttpEngagementService(
  options: HttpEngagementServiceOptions,
): EngagementService {
  const baseUrl = normalizeBaseUrl(options.baseUrl)
  if (!baseUrl) {
    throw new Error('createHttpEngagementService requires a non-empty baseUrl.')
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const fetchImpl = options.fetch ?? globalThis.fetch.bind(globalThis)
  const anonKey = options.anonKey?.trim() || undefined

  async function requestJson(
    method: 'GET' | 'PUT' | 'POST' | 'PATCH' | 'DELETE',
    path: string,
    options?: {
      body?: unknown
      accessToken?: string | null
    },
  ): Promise<{ status: number, data: unknown }> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const headers: Record<string, string> = {
        Accept: 'application/json',
      }

      if (anonKey) {
        headers.apikey = anonKey
      }

      const userToken = options?.accessToken?.trim()
      if (userToken) {
        headers.Authorization = `Bearer ${userToken}`
      }
      else if (anonKey) {
        headers.Authorization = `Bearer ${anonKey}`
      }

      if (options?.body !== undefined) {
        headers['Content-Type'] = 'application/json'
      }

      const response = await fetchImpl(joinApiPath(baseUrl, path), {
        method,
        headers,
        body: options?.body === undefined ? undefined : JSON.stringify(options.body),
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
          throw new EngagementServiceError({
            code: 'unavailable',
            message: 'The engagement service returned invalid JSON.',
          })
        }
      }

      if (!response.ok) {
        throw mapHttpError(response.status, data, response.headers)
      }

      return { status: response.status, data }
    }
    catch (error) {
      if (isEngagementServiceError(error)) {
        throw error
      }

      if (isAbortError(error)) {
        throw new EngagementServiceError({
          code: 'timeout',
          message: 'The engagement service request timed out.',
        })
      }

      throw new EngagementServiceError({
        code: 'unavailable',
        message: 'The engagement service is temporarily unavailable.',
      })
    }
    finally {
      clearTimeout(timer)
    }
  }

  async function getMyClap(slug: string, accessToken: string): Promise<boolean> {
    const encoded = encodeEngagementSlugParam(slug)
    const { data } = await requestJson(
      'GET',
      `/api/articles/${encoded}/me`,
      { accessToken },
    )

    if (!data || typeof data !== 'object') {
      throw new EngagementServiceError({
        code: 'unavailable',
        message: 'The engagement service returned invalid clap status.',
      })
    }

    return Boolean((data as { clapped?: unknown }).clapped)
  }

  return {
    async getEngagement(
      slug: string,
      options?: GetEngagementOptions,
    ): Promise<ArticleEngagement> {
      const encoded = encodeEngagementSlugParam(slug)
      const page = options?.page && options.page > 0 ? options.page : 1
      const { data } = await requestJson(
        'GET',
        `/api/articles/${encoded}/engagement?page=${page}`,
        { accessToken: options?.accessToken },
      )

      const engagement = sanitizeEngagement(data)
      if (!engagement) {
        throw new EngagementServiceError({
          code: 'unavailable',
          message: 'The engagement service returned invalid data.',
        })
      }

      const token = options?.accessToken?.trim()
      if (token) {
        try {
          engagement.clapped = await getMyClap(slug, token)
        }
        catch (error) {
          if (isEngagementServiceError(error) && error.code === 'unauthorized') {
            engagement.clapped = false
          }
          else {
            throw error
          }
        }
      }

      return engagement
    },

    getMyClap,

    async setClap(
      slug: string,
      clapped: boolean,
      accessToken: string,
    ): Promise<ClapMutationResult> {
      const encoded = encodeEngagementSlugParam(slug)
      const { data } = await requestJson(
        'PUT',
        `/api/articles/${encoded}/clap`,
        {
          accessToken,
          body: { clapped },
        },
      )

      const result = sanitizeClapResult(data, slug)
      if (!result) {
        throw new EngagementServiceError({
          code: 'unavailable',
          message: 'The engagement service returned an invalid clap result.',
        })
      }

      return result
    },

    async createComment(
      slug: string,
      body: string,
      accessToken: string,
    ): Promise<PublicComment> {
      assertCommentBody(body)
      const encoded = encodeEngagementSlugParam(slug)
      const { data } = await requestJson(
        'POST',
        `/api/articles/${encoded}/comments`,
        {
          accessToken,
          body: { body: body.trim() },
        },
      )
      return requireCommentPayload(data)
    },

    async editComment(
      slug: string,
      commentId: string,
      body: string,
      accessToken: string,
    ): Promise<PublicComment> {
      assertCommentBody(body)
      const encoded = encodeEngagementSlugParam(slug)
      const { data } = await requestJson(
        'PATCH',
        `/api/articles/${encoded}/comments/${encodeURIComponent(commentId)}`,
        {
          accessToken,
          body: { body: body.trim() },
        },
      )
      return requireCommentPayload(data)
    },

    async deleteComment(
      slug: string,
      commentId: string,
      accessToken: string,
    ): Promise<void> {
      const encoded = encodeEngagementSlugParam(slug)
      await requestJson(
        'DELETE',
        `/api/articles/${encoded}/comments/${encodeURIComponent(commentId)}`,
        { accessToken },
      )
    },
  }
}

function assertCommentBody(body: string): void {
  const trimmed = body.trim()
  if (trimmed.length < 1 || trimmed.length > COMMENT_MAX_LENGTH) {
    throw new EngagementServiceError({
      code: 'invalid_request',
      message: `Comment must be between 1 and ${COMMENT_MAX_LENGTH} characters.`,
    })
  }
}

function requireCommentPayload(data: unknown): PublicComment {
  const comment = data && typeof data === 'object' && 'comment' in data
    ? sanitizeOneComment((data as { comment: unknown }).comment)
    : sanitizeOneComment(data)

  if (!comment) {
    throw new EngagementServiceError({
      code: 'unavailable',
      message: 'The engagement service returned an invalid comment.',
    })
  }

  return comment
}

export function normalizeEngagementApiBaseUrl(value: unknown): string {
  return normalizeBaseUrl(typeof value === 'string' ? value : '')
}

function normalizeBaseUrl(value: string): string {
  return value.trim().replace(/\/+$/, '')
}

function joinApiPath(baseUrl: string, path: string): string {
  const suffix = path.startsWith('/') ? path : `/${path}`
  return `${baseUrl}${suffix}`
}

function sanitizeEngagement(data: unknown): ArticleEngagement | null {
  if (!data || typeof data !== 'object') {
    return null
  }

  const row = data as Record<string, unknown>
  const slug = typeof row.slug === 'string' ? toEngagementSlug(row.slug) : ''
  if (!slug) {
    return null
  }

  const claps = toNonNegativeInt(row.claps)
  const commentCount = toNonNegativeInt(row.commentCount ?? row.comment_count)
  if (claps == null || commentCount == null) {
    return null
  }

  const page = toPositiveInt(row.page) ?? 1
  const pageSize = toPositiveInt(row.pageSize) ?? 20
  const total = toNonNegativeInt(row.total) ?? commentCount
  const hasMore = Boolean(row.hasMore)
  const comments = sanitizeComments(row.comments)

  const engagement: ArticleEngagement = {
    slug,
    claps,
    commentCount,
    comments,
    page,
    pageSize,
    total,
    hasMore,
  }

  if (typeof row.clapped === 'boolean') {
    engagement.clapped = row.clapped
  }

  return engagement
}

function sanitizeClapResult(
  data: unknown,
  fallbackSlug: string,
): ClapMutationResult | null {
  if (!data || typeof data !== 'object') {
    return null
  }

  const row = data as Record<string, unknown>
  const slug = typeof row.slug === 'string'
    ? toEngagementSlug(row.slug)
    : toEngagementSlug(fallbackSlug)
  const claps = toNonNegativeInt(row.claps)
  if (!slug || claps == null || typeof row.clapped !== 'boolean') {
    return null
  }

  return { slug, claps, clapped: row.clapped }
}

function sanitizeComments(value: unknown): PublicComment[] {
  if (!Array.isArray(value)) {
    return []
  }

  const out: PublicComment[] = []
  for (const item of value) {
    const parsed = sanitizeOneComment(item)
    if (parsed) {
      out.push(parsed)
    }
  }
  return out
}

function sanitizeOneComment(value: unknown): PublicComment | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const row = value as Record<string, unknown>
  const id = typeof row.id === 'string' ? row.id : ''
  const body = typeof row.body === 'string' ? row.body : ''
  const createdAt = typeof row.createdAt === 'string'
    ? row.createdAt
    : typeof row.created_at === 'string'
      ? row.created_at
      : ''
  if (!id || !createdAt) {
    return null
  }

  const authorRaw = row.author && typeof row.author === 'object'
    ? row.author as Record<string, unknown>
    : null
  const displayName = typeof authorRaw?.displayName === 'string'
    && authorRaw.displayName.trim()
    ? authorRaw.displayName.trim()
    : 'Deleted user'
  const avatarUrl = typeof authorRaw?.avatarUrl === 'string'
    && /^https?:\/\//i.test(authorRaw.avatarUrl)
    ? authorRaw.avatarUrl
    : null

  return {
    id,
    body,
    createdAt,
    updatedAt: typeof row.updatedAt === 'string'
      ? row.updatedAt
      : typeof row.updated_at === 'string'
        ? row.updated_at
        : null,
    author: { displayName, avatarUrl },
    isMine: Boolean(row.isMine),
  }
}

function toNonNegativeInt(value: unknown): number | null {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n) || n < 0) {
    return null
  }
  return Math.floor(n)
}

function toPositiveInt(value: unknown): number | null {
  const n = toNonNegativeInt(value)
  if (n == null || n < 1) {
    return null
  }
  return n
}

function mapHttpError(
  status: number,
  data: unknown,
  headers: Headers,
): EngagementServiceError {
  const body = (data && typeof data === 'object' ? data : {}) as ErrorBody
  const remoteCode = typeof body.error === 'string' ? body.error : undefined
  const message = typeof body.message === 'string' && body.message.trim()
    ? body.message
    : defaultMessageForStatus(status)

  return new EngagementServiceError({
    code: mapErrorCode(status, remoteCode),
    message,
    retryAfterMs: parseRetryAfterMs(headers.get('Retry-After')),
  })
}

function mapErrorCode(
  status: number,
  remoteCode: string | undefined,
): EngagementServiceErrorCode {
  if (remoteCode === 'unauthorized'
    || remoteCode === 'forbidden'
    || remoteCode === 'not_found'
    || remoteCode === 'invalid_request'
    || remoteCode === 'invalid_slug'
    || remoteCode === 'invalid_comment_body'
    || remoteCode === 'rate_limited'
    || remoteCode === 'unavailable'
  ) {
    if (remoteCode === 'invalid_slug' || remoteCode === 'invalid_comment_body') {
      return 'invalid_request'
    }
    return remoteCode
  }

  if (status === 401) {
    return 'unauthorized'
  }
  if (status === 403) {
    return 'forbidden'
  }
  if (status === 404) {
    return 'not_found'
  }
  if (status === 429) {
    return 'rate_limited'
  }
  if (status === 400 || status === 422) {
    return 'invalid_request'
  }

  return 'unavailable'
}

function defaultMessageForStatus(status: number): string {
  if (status === 401) {
    return 'Sign in required.'
  }
  if (status === 403) {
    return 'That action is not allowed.'
  }
  if (status === 404) {
    return 'Not found.'
  }
  if (status === 429) {
    return 'Too many attempts. Please wait and try again.'
  }
  return 'The engagement service is temporarily unavailable.'
}

function parseRetryAfterMs(value: string | null): number | undefined {
  if (!value) {
    return undefined
  }

  const asSeconds = Number.parseInt(value, 10)
  if (Number.isFinite(asSeconds) && asSeconds >= 0) {
    return asSeconds * 1000
  }

  const asDate = Date.parse(value)
  if (Number.isFinite(asDate)) {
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
