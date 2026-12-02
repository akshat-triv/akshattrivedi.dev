import { resolveActiveHeadingId } from '~/utils/activeHeading'

/**
 * Tracks which heading id is currently in the reading viewport.
 */
export function useActiveHeading(
  ids: MaybeRefOrGetter<string[]>,
  options: { offsetPx?: number } = {},
) {
  const activeId = ref<string | null>(null)
  const offsetPx = options.offsetPx ?? 120

  function updateActiveId() {
    const list = toValue(ids)
    if (list.length === 0 || typeof document === 'undefined') {
      activeId.value = null
      return
    }

    const positions = list.flatMap((id) => {
      const element = document.getElementById(id)
      if (!element) {
        return []
      }

      return [{ id, top: element.getBoundingClientRect().top }]
    })

    activeId.value = resolveActiveHeadingId(positions, {
      offsetPx,
      scrollY: window.scrollY,
      viewportHeight: window.innerHeight,
      documentHeight: document.documentElement.scrollHeight,
    })
  }

  onMounted(() => {
    updateActiveId()
    window.addEventListener('scroll', updateActiveId, { passive: true })
    window.addEventListener('resize', updateActiveId)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', updateActiveId)
    window.removeEventListener('resize', updateActiveId)
  })

  watch(
    () => toValue(ids),
    () => {
      nextTick(updateActiveId)
    },
  )

  return { activeId }
}
