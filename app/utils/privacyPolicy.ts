/**
 * Document shape for the Privacy Policy Markdown page (`content/privacy-policy.md`).
 * Queried from the Nuxt Content `pages` collection and rendered with ContentRenderer.
 */
export interface PrivacyPolicyDocument {
  title: string
  description?: string
  path?: string
  body?: {
    type?: string
    value?: unknown
    children?: unknown[]
    [key: string]: unknown
  } | null
  [key: string]: unknown
}

export function queryPrivacyPolicy() {
  return queryCollection('pages').path('/privacy-policy').first()
}
