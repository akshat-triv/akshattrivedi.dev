import type { ResolvedTheme, ThemePreference } from '~/utils/theme'
import {
  nextThemePreference,
  readStoredThemePreference,
  resolveTheme,
  writeStoredThemePreference,
} from '~/utils/theme'

function getSystemPrefersDark(): boolean {
  if (!import.meta.client) {
    return false
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function applyResolvedTheme(theme: ResolvedTheme): void {
  if (!import.meta.client) {
    return
  }

  const root = document.documentElement
  root.setAttribute('data-theme', theme)
  root.style.colorScheme = theme
}

export function useTheme() {
  const preference = useState<ThemePreference>('theme-preference', () => 'system')
  const resolved = useState<ResolvedTheme>('theme-resolved', () => 'light')

  const syncResolved = () => {
    resolved.value = resolveTheme(preference.value, getSystemPrefersDark())
    applyResolvedTheme(resolved.value)
  }

  const setPreference = (next: ThemePreference) => {
    preference.value = next
    writeStoredThemePreference(
      import.meta.client ? window.localStorage : null,
      next,
    )
    syncResolved()
  }

  const cyclePreference = () => {
    setPreference(nextThemePreference(preference.value))
  }

  const clearPreference = () => {
    setPreference('system')
  }

  if (import.meta.client) {
    onMounted(() => {
      preference.value = readStoredThemePreference(window.localStorage)
      syncResolved()

      const media = window.matchMedia('(prefers-color-scheme: dark)')
      const onSystemChange = () => {
        if (preference.value === 'system') {
          syncResolved()
        }
      }

      media.addEventListener('change', onSystemChange)
      onUnmounted(() => {
        media.removeEventListener('change', onSystemChange)
      })
    })
  }

  return {
    preference,
    resolved,
    setPreference,
    cyclePreference,
    clearPreference,
  }
}
