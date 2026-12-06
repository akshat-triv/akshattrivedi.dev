import type {
  EngagementServiceErrorCode,
  EngagementServiceErrorOptions,
} from '../../types/engagement'

export type {
  ArticleEngagement,
  ClapMutationResult,
  EngagementService,
  GetEngagementOptions,
  PublicComment,
} from '../../types/engagement'

export { COMMENT_MAX_LENGTH, COMMENT_PAGE_SIZE } from '../../types/engagement'

export class EngagementServiceError extends Error {
  readonly code: EngagementServiceErrorCode
  readonly retryAfterMs?: number

  constructor(options: EngagementServiceErrorOptions) {
    super(options.message)
    this.name = 'EngagementServiceError'
    this.code = options.code
    this.retryAfterMs = options.retryAfterMs
  }
}

export function isEngagementServiceError(
  error: unknown,
): error is EngagementServiceError {
  return error instanceof EngagementServiceError
}

export function engagementServiceErrorMessage(error: unknown): string {
  if (isEngagementServiceError(error)) {
    switch (error.code) {
      case 'unauthorized':
        return 'Sign in to continue.'
      case 'forbidden':
        return 'That action is not allowed.'
      case 'not_found':
        return 'This engagement resource was not found.'
      case 'invalid_request':
        return error.message || 'That request was invalid.'
      case 'rate_limited':
        return error.retryAfterMs
          ? `Too many attempts. Try again in ${Math.ceil(error.retryAfterMs / 1000)}s.`
          : 'Too many attempts. Please wait and try again.'
      case 'timeout':
        return 'The request timed out. Please try again.'
      case 'unavailable':
      default:
        return 'Engagement is temporarily unavailable.'
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'Something went wrong loading engagement.'
}
