export type EngagementServiceErrorCode
  = | 'unauthorized'
    | 'forbidden'
    | 'not_found'
    | 'invalid_request'
    | 'rate_limited'
    | 'timeout'
    | 'unavailable'

export interface PublicCommentAuthor {
  displayName: string
  avatarUrl: string | null
}

export interface PublicComment {
  id: string
  body: string
  createdAt: string
  updatedAt: string | null
  author: PublicCommentAuthor
  isMine: boolean
}

export interface ArticleEngagement {
  slug: string
  claps: number
  commentCount: number
  comments: PublicComment[]
  page: number
  pageSize: number
  total: number
  hasMore: boolean
  /** Present when the viewer session was known at fetch time. */
  clapped?: boolean
}

export interface ClapMutationResult {
  slug: string
  claps: number
  clapped: boolean
}

export const COMMENT_MAX_LENGTH = 500
export const COMMENT_PAGE_SIZE = 20

export interface CommentMutationResult {
  comment: PublicComment
}

export interface EngagementServiceErrorOptions {
  code: EngagementServiceErrorCode
  message: string
  retryAfterMs?: number
}

export interface GetEngagementOptions {
  page?: number
  accessToken?: string | null
}

export interface EngagementService {
  getEngagement(slug: string, options?: GetEngagementOptions): Promise<ArticleEngagement>
  getMyClap(slug: string, accessToken: string): Promise<boolean>
  setClap(slug: string, clapped: boolean, accessToken: string): Promise<ClapMutationResult>
  createComment(slug: string, body: string, accessToken: string): Promise<PublicComment>
  editComment(
    slug: string,
    commentId: string,
    body: string,
    accessToken: string,
  ): Promise<PublicComment>
  deleteComment(slug: string, commentId: string, accessToken: string): Promise<void>
}
