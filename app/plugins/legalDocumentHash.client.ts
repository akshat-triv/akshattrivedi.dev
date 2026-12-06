import {
  type LegalDocumentId,
  isLegalDocumentId,
  readActiveLegalDocumentId,
  writeLegalDocumentHash,
} from '~/utils/legalDocuments'

/**
 * Keep the shared legal dialog and `#privacy-policy` / `#terms-of-use` hashes
 * in sync on the client. Fragments are not sent to the server.
 */
export default defineNuxtPlugin(() => {
  const activeId = useState<LegalDocumentId | null>('legal-document-id', () => null)

  const syncActiveFromLocation = () => {
    const nextId = readActiveLegalDocumentId()
    if (activeId.value !== nextId) {
      activeId.value = nextId
    }
  }

  syncActiveFromLocation()
  window.addEventListener('hashchange', syncActiveFromLocation)

  // Modal dismiss (Escape / backdrop) clears state via v-model without close().
  watch(activeId, (id) => {
    writeLegalDocumentHash(isLegalDocumentId(id) ? id : null)
  })
})
