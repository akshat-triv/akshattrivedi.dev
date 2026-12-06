/**
 * Shared open state so the footer and auth modal can open the same privacy dialog.
 */
export function usePrivacyPolicy() {
  const isOpen = useState<boolean>('privacy-policy-open', () => false)

  const open = () => {
    isOpen.value = true
  }

  const close = () => {
    isOpen.value = false
  }

  return {
    isOpen,
    open,
    close,
  }
}
