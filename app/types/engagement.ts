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
}
