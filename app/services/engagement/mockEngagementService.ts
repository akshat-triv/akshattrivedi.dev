import type {
  ArticleEngagement,
  ClapMutationResult,
  EngagementService,
  GetEngagementOptions,
  PublicComment,
} from '../../types/engagement'
import { COMMENT_MAX_LENGTH, COMMENT_PAGE_SIZE } from '../../types/engagement'
import { toEngagementSlug } from '../../utils/engagementSlug'
import { EngagementServiceError } from './engagementService'

interface MockStoredComment {
  id: string
  userId: string
  body: string
  createdAt: string
  updatedAt: string | null
  author: PublicComment['author']
}

interface MockArticleState {
  claps: number
  clappedUserIds: Set<string>
  comments: MockStoredComment[]
}

export interface MockEngagementServiceOptions {
  /** Deterministic user id derived from access tokens in tests. */
  resolveUserId?: (accessToken: string) => string | null
  initial?: Record<string, Partial<{
    claps: number
    clappedUserIds: Set<string>
    comments: PublicComment[]
  }>>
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
      comments: (seed.comments ?? []).map(comment => ({
        id: comment.id,
        userId: comment.isMine ? 'user-1' : `user:${comment.id}`,
        body: comment.body,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
        author: comment.author,
      })),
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

  function requireUser(accessToken: string): string {
    const userId = resolveUserId(accessToken)
    if (!userId) {
      throw new EngagementServiceError({
        code: 'unauthorized',
        message: 'Sign in required.',
      })
    }
    return userId
  }

  function assertBody(body: string): string {
    const trimmed = body.trim()
    if (trimmed.length < 1 || trimmed.length > COMMENT_MAX_LENGTH) {
      throw new EngagementServiceError({
        code: 'invalid_request',
        message: `Comment must be between 1 and ${COMMENT_MAX_LENGTH} characters.`,
      })
    }
    return trimmed
  }

  function toPublic(comment: MockStoredComment, viewerId: string | null): PublicComment {
    return {
      id: comment.id,
      body: comment.body,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      author: comment.author,
      isMine: viewerId != null && viewerId === comment.userId,
    }
  }

  return {
    async getEngagement(
      slug: string,
      getOptions?: GetEngagementOptions,
    ): Promise<ArticleEngagement> {
      const key = toEngagementSlug(slug)
      const state = ensure(key)
      const page = getOptions?.page && getOptions.page > 0 ? getOptions.page : 1
      const pageSize = COMMENT_PAGE_SIZE
      const newestFirst = [...state.comments].reverse()
      const start = (page - 1) * pageSize
      const slice = newestFirst.slice(start, start + pageSize)
      const token = getOptions?.accessToken?.trim()
      const viewerId = token ? resolveUserId(token) : null

      const engagement: ArticleEngagement = {
        slug: key,
        claps: state.claps,
        commentCount: state.comments.length,
        comments: slice.map(comment => toPublic(comment, viewerId)),
        page,
        pageSize,
        total: state.comments.length,
        hasMore: start + pageSize < state.comments.length,
      }

      if (token) {
        engagement.clapped = viewerId ? state.clappedUserIds.has(viewerId) : false
      }

      return engagement
    },

    async getMyClap(slug: string, accessToken: string): Promise<boolean> {
      const userId = requireUser(accessToken)
      return ensure(slug).clappedUserIds.has(userId)
    },

    async setClap(
      slug: string,
      clapped: boolean,
      accessToken: string,
    ): Promise<ClapMutationResult> {
      const userId = requireUser(accessToken)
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

    async createComment(
      slug: string,
      body: string,
      accessToken: string,
    ): Promise<PublicComment> {
      const userId = requireUser(accessToken)
      const trimmed = assertBody(body)
      const state = ensure(slug)
      const comment: MockStoredComment = {
        id: `comment-${state.comments.length + 1}-${Date.now()}`,
        userId,
        body: trimmed,
        createdAt: new Date().toISOString(),
        updatedAt: null,
        author: {
          displayName: 'Test User',
          avatarUrl: null,
        },
      }
      state.comments.push(comment)
      return toPublic(comment, userId)
    },

    async editComment(
      slug: string,
      commentId: string,
      body: string,
      accessToken: string,
    ): Promise<PublicComment> {
      const userId = requireUser(accessToken)
      const trimmed = assertBody(body)
      const state = ensure(slug)
      const comment = state.comments.find(item => item.id === commentId)
      if (!comment) {
        throw new EngagementServiceError({
          code: 'not_found',
          message: 'Comment not found.',
        })
      }
      if (comment.userId !== userId) {
        throw new EngagementServiceError({
          code: 'forbidden',
          message: 'You cannot modify this comment.',
        })
      }
      comment.body = trimmed
      comment.updatedAt = new Date().toISOString()
      return toPublic(comment, userId)
    },

    async deleteComment(
      slug: string,
      commentId: string,
      accessToken: string,
    ): Promise<void> {
      const userId = requireUser(accessToken)
      const state = ensure(slug)
      const index = state.comments.findIndex(item => item.id === commentId)
      if (index < 0) {
        throw new EngagementServiceError({
          code: 'not_found',
          message: 'Comment not found.',
        })
      }
      if (state.comments[index]!.userId !== userId) {
        throw new EngagementServiceError({
          code: 'forbidden',
          message: 'You cannot modify this comment.',
        })
      }
      state.comments.splice(index, 1)
    },
  }
}

function defaultResolveUserId(accessToken: string): string | null {
  const trimmed = accessToken.trim()
  if (!trimmed || trimmed.split('.').length !== 3) {
    return null
  }
  return `user:${trimmed.slice(0, 24)}`
}
