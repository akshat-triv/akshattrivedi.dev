import {
  type LegalDocumentId,
  writeLegalDocumentHash,
} from '~/utils/legalDocuments'

/**
 * Shared dialog state for Privacy Policy and Terms of Use.
 * Incoming hash changes are handled by `legalDocumentHash.client.ts`.
 */
export function useLegalDocument() {
  const activeId = useState<LegalDocumentId | null>('legal-document-id', () => null)

  const isOpen = computed(() => activeId.value !== null)

  const open = (id: LegalDocumentId) => {
    activeId.value = id
    writeLegalDocumentHash(id)
  }

  const close = () => {
    activeId.value = null
    writeLegalDocumentHash(null)
  }

  return {
    activeId,
    isOpen,
    open,
    close,
  }
}
