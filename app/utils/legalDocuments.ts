/** Supported legal documents rendered as dedicated site pages. */
export const LEGAL_DOCUMENT_IDS = ['privacy-policy', 'terms-of-use'] as const

export type LegalDocumentId = (typeof LEGAL_DOCUMENT_IDS)[number]

export const LEGAL_DOCUMENT_META: Record<LegalDocumentId, {
  title: string
  path: string
  unavailableMessage: string
}> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    path: '/privacy-policy',
    unavailableMessage: 'Privacy policy content is unavailable.',
  },
  'terms-of-use': {
    title: 'Terms of Use',
    path: '/terms-of-use',
    unavailableMessage: 'Terms of use content is unavailable.',
  },
}

export const PRIVACY_POLICY_PATH = LEGAL_DOCUMENT_META['privacy-policy'].path
export const TERMS_OF_USE_PATH = LEGAL_DOCUMENT_META['terms-of-use'].path

/**
 * Document shape for legal Markdown pages queried from the Nuxt Content
 * `pages` collection and rendered with ContentRenderer.
 */
export interface LegalDocument {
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

export function isLegalDocumentId(value: unknown): value is LegalDocumentId {
  return typeof value === 'string'
    && (LEGAL_DOCUMENT_IDS as readonly string[]).includes(value)
}

export function getLegalDocumentPath(id: LegalDocumentId): string {
  return LEGAL_DOCUMENT_META[id].path
}

export function queryLegalDocument(id: LegalDocumentId) {
  return queryCollection('pages').path(LEGAL_DOCUMENT_META[id].path).first()
}

/**
 * Resolve a legacy `#privacy-policy` / `#terms-of-use` fragment to a document id.
 * Accepts a raw `location.hash` value (with or without leading `#`).
 */
export function readLegalDocumentIdFromHash(hash: string): LegalDocumentId | null {
  const normalized = hash.replace(/^#/, '')
  return isLegalDocumentId(normalized) ? normalized : null
}
