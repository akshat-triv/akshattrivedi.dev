import { getPrefersReducedMotion } from '~/utils/reducedMotion'

export function useReducedMotion() {
  const prefersReducedMotion = useState('prefers-reduced-motion', () => false)

  if (import.meta.client) {
    onMounted(() => {
      const media = window.matchMedia('(prefers-reduced-motion: reduce)')
      prefersReducedMotion.value = getPrefersReducedMotion(media)

      const onChange = () => {
        prefersReducedMotion.value = getPrefersReducedMotion(media)
      }

      media.addEventListener('change', onChange)
      onUnmounted(() => {
        media.removeEventListener('change', onChange)
      })
    })
  }

  return {
    prefersReducedMotion,
  }
}
