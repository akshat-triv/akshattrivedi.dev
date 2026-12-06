/**
 * Compatibility wrapper for callers that only open the Privacy Policy.
 * Prefer `useLegalDocument` for new code.
 */
export function usePrivacyPolicy() {
  const { activeId, open: openLegal, close } = useLegalDocument()

  const isOpen = computed(() => activeId.value === 'privacy-policy')

  const open = () => {
    openLegal('privacy-policy')
  }

  return {
    isOpen,
    open,
    close,
  }
}
