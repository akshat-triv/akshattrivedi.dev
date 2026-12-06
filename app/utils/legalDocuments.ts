/** Supported legal documents shown in the shared site dialog. */
export const LEGAL_DOCUMENT_IDS = ['privacy-policy', 'terms-of-use'] as const

export type LegalDocumentId = (typeof LEGAL_DOCUMENT_IDS)[number]

export const LEGAL_DOCUMENT_META: Record<LegalDocumentId, {
  title: string
  hash: string
  hashTarget: string
  path: string
  closeLabel: string
  unavailableMessage: string
}> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    hash: 'privacy-policy',
    hashTarget: '#privacy-policy',
    path: '/privacy-policy',
    closeLabel: 'Close privacy policy',
    unavailableMessage: 'Privacy policy content is unavailable.',
  },
  'terms-of-use': {
    title: 'Terms of Use',
    hash: 'terms-of-use',
    hashTarget: '#terms-of-use',
    path: '/terms-of-use',
    closeLabel: 'Close terms of use',
    unavailableMessage: 'Terms of use content is unavailable.',
  },
}

export const PRIVACY_POLICY_HASH = LEGAL_DOCUMENT_META['privacy-policy'].hash
export const PRIVACY_POLICY_HASH_TARGET = LEGAL_DOCUMENT_META['privacy-policy'].hashTarget
export const TERMS_OF_USE_HASH = LEGAL_DOCUMENT_META['terms-of-use'].hash
export const TERMS_OF_USE_HASH_TARGET = LEGAL_DOCUMENT_META['terms-of-use'].hashTarget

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

/** @deprecated Prefer `LegalDocument`. */
export type PrivacyPolicyDocument = LegalDocument

export function isLegalDocumentId(value: unknown): value is LegalDocumentId {
  return typeof value === 'string'
    && (LEGAL_DOCUMENT_IDS as readonly string[]).includes(value)
}

export function queryLegalDocument(id: LegalDocumentId) {
  return queryCollection('pages').path(LEGAL_DOCUMENT_META[id].path).first()
}

export function queryPrivacyPolicy() {
  return queryLegalDocument('privacy-policy')
}

export function queryTermsOfUse() {
  return queryLegalDocument('terms-of-use')
}

export function readLocationHash(): string {
  if (typeof window === 'undefined') {
    return ''
  }

  return window.location.hash
}

export function readActiveLegalDocumentId(): LegalDocumentId | null {
  const hash = readLocationHash().replace(/^#/, '')
  return isLegalDocumentId(hash) ? hash : null
}

export function isPrivacyPolicyHashActive(): boolean {
  return readActiveLegalDocumentId() === 'privacy-policy'
}

export function isTermsOfUseHashActive(): boolean {
  return readActiveLegalDocumentId() === 'terms-of-use'
}

/**
 * Update the URL fragment for a legal dialog without adding history entries.
 * Pass `null` to clear a legal-document hash. No-op on the server.
 */
export function writeLegalDocumentHash(id: LegalDocumentId | null): void {
  if (typeof window === 'undefined') {
    return
  }

  const nextHash = id ? LEGAL_DOCUMENT_META[id].hashTarget : ''
  if (readLocationHash() === nextHash) {
    return
  }

  // Avoid clearing unrelated hashes (e.g. `#main-content`).
  if (!id && !isLegalDocumentId(readLocationHash().replace(/^#/, ''))) {
    return
  }

  const { pathname, search } = window.location
  window.history.replaceState(
    window.history.state,
    '',
    `${pathname}${search}${nextHash}`,
  )
}

/** @deprecated Prefer `writeLegalDocumentHash('privacy-policy' | null)`. */
export function writePrivacyPolicyHash(shouldOpen: boolean): void {
  writeLegalDocumentHash(shouldOpen ? 'privacy-policy' : null)
}
