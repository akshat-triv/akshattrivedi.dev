export type NewsletterServiceErrorCode
  = | 'invalid_request'
    | 'invalid_token'
    | 'rate_limited'
    | 'timeout'
    | 'unavailable'

export interface NewsletterServiceErrorOptions {
  code: NewsletterServiceErrorCode
  message: string
  retryAfterMs?: number
}

export interface NewsletterUnsubscribeResult {
  status: 'unsubscribed'
  message: string
}

export interface NewsletterService {
  unsubscribe: (token: string) => Promise<NewsletterUnsubscribeResult>
}
