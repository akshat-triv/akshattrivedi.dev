export const THEME_STORAGE_KEY = 'theme-preference'

export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system'
}

export function readStoredThemePreference(
  storage: Pick<Storage, 'getItem'> | null | undefined,
): ThemePreference {
  if (!storage) {
    return 'system'
  }

  try {
    const stored = storage.getItem(THEME_STORAGE_KEY)
    return isThemePreference(stored) ? stored : 'system'
  }
  catch {
    return 'system'
  }
}

export function writeStoredThemePreference(
  storage: Pick<Storage, 'setItem' | 'removeItem'> | null | undefined,
  preference: ThemePreference,
): void {
  if (!storage) {
    return
  }

  try {
    if (preference === 'system') {
      storage.removeItem(THEME_STORAGE_KEY)
      return
    }

    storage.setItem(THEME_STORAGE_KEY, preference)
  }
  catch {
    // Ignore quota / private-mode failures; in-memory state still applies.
  }
}

export function resolveTheme(
  preference: ThemePreference,
  prefersDark: boolean,
): ResolvedTheme {
  if (preference === 'system') {
    return prefersDark ? 'dark' : 'light'
  }

  return preference
}

export function nextThemePreference(preference: ThemePreference): ThemePreference {
  if (preference === 'system') {
    return 'light'
  }

  if (preference === 'light') {
    return 'dark'
  }

  return 'system'
}

/**
 * Inline bootstrap script applied before paint to avoid a wrong-theme flash.
 * Keep storage key and attribute names aligned with the theme utils above.
 */
export const THEME_BOOTSTRAP_SCRIPT = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var s=localStorage.getItem(k);var t=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var d=document.documentElement;d.setAttribute('data-theme',t);d.style.colorScheme=t;}catch(e){}})();`
