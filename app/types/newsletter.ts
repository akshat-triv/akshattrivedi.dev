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

export interface NewsletterSubscribeResult {
  status: 'subscribed'
  message: string
}

export interface NewsletterUnsubscribeResult {
  status: 'unsubscribed'
  message: string
}

export interface NewsletterService {
  subscribe: (email: string) => Promise<NewsletterSubscribeResult>
  unsubscribe: (token: string) => Promise<NewsletterUnsubscribeResult>
}
