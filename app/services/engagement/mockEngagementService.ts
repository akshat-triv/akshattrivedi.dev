import type {
  ArticleEngagement,
  ClapMutationResult,
  EngagementService,
  GetEngagementOptions,
  PublicComment,
} from '../../types/engagement'
import { toEngagementSlug } from '../../utils/engagementSlug'
import { EngagementServiceError } from './engagementService'

interface MockArticleState {
  claps: number
  clappedUserIds: Set<string>
  comments: PublicComment[]
}

export interface MockEngagementServiceOptions {
  /** Deterministic user id derived from access tokens in tests. */
  resolveUserId?: (accessToken: string) => string | null
  initial?: Record<string, Partial<MockArticleState>>
}

/**
 * In-memory engagement adapter for tests and local UI without a live function.
 */
export function createMockEngagementService(
  options: MockEngagementServiceOptions = {},
): EngagementService {
  const articles = new Map<string, MockArticleState>()
  const resolveUserId = options.resolveUserId ?? defaultResolveUserId

  for (const [slug, seed] of Object.entries(options.initial ?? {})) {
    const key = toEngagementSlug(slug)
    articles.set(key, {
      claps: seed.claps ?? seed.clappedUserIds?.size ?? 0,
      clappedUserIds: new Set(seed.clappedUserIds ?? []),
      comments: [...(seed.comments ?? [])],
    })
  }

  function ensure(slug: string): MockArticleState {
    const key = toEngagementSlug(slug)
    let state = articles.get(key)
    if (!state) {
      state = {
        claps: 0,
        clappedUserIds: new Set(),
        comments: [],
      }
      articles.set(key, state)
    }
    return state
  }

  return {
    async getEngagement(
      slug: string,
      getOptions?: GetEngagementOptions,
    ): Promise<ArticleEngagement> {
      const key = toEngagementSlug(slug)
      const state = ensure(key)
      const page = getOptions?.page && getOptions.page > 0 ? getOptions.page : 1
      const pageSize = 20
      const newestFirst = [...state.comments].reverse()
      const start = (page - 1) * pageSize
      const slice = newestFirst.slice(start, start + pageSize)

      const engagement: ArticleEngagement = {
        slug: key,
        claps: state.claps,
        commentCount: state.comments.length,
        comments: slice,
        page,
        pageSize,
        total: state.comments.length,
        hasMore: start + pageSize < state.comments.length,
      }

      const token = getOptions?.accessToken?.trim()
      if (token) {
        const userId = resolveUserId(token)
        engagement.clapped = userId ? state.clappedUserIds.has(userId) : false
      }

      return engagement
    },

    async getMyClap(slug: string, accessToken: string): Promise<boolean> {
      const userId = resolveUserId(accessToken)
      if (!userId) {
        throw new EngagementServiceError({
          code: 'unauthorized',
          message: 'Sign in required.',
        })
      }
      return ensure(slug).clappedUserIds.has(userId)
    },

    async setClap(
      slug: string,
      clapped: boolean,
      accessToken: string,
    ): Promise<ClapMutationResult> {
      const userId = resolveUserId(accessToken)
      if (!userId) {
        throw new EngagementServiceError({
          code: 'unauthorized',
          message: 'Sign in required.',
        })
      }

      const key = toEngagementSlug(slug)
      const state = ensure(key)
      const has = state.clappedUserIds.has(userId)

      if (clapped && !has) {
        state.clappedUserIds.add(userId)
        state.claps += 1
      }
      else if (!clapped && has) {
        state.clappedUserIds.delete(userId)
        state.claps = Math.max(0, state.claps - 1)
      }

      return {
        slug: key,
        claps: state.claps,
        clapped: state.clappedUserIds.has(userId),
      }
    },
  }
}

function defaultResolveUserId(accessToken: string): string | null {
  const trimmed = accessToken.trim()
  if (!trimmed || trimmed.split('.').length !== 3) {
    return null
  }
  // Stable fake id for mock tokens in tests.
  return `user:${trimmed.slice(0, 24)}`
}
