import { describe, expect, it } from 'vitest'
import {
  THEME_BOOTSTRAP_SCRIPT,
  THEME_STORAGE_KEY,
  isThemePreference,
  nextThemePreference,
  readStoredThemePreference,
  resolveTheme,
  writeStoredThemePreference,
} from '../../app/utils/theme'

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const store = new Map<string, string>(Object.entries(initial))

  return {
    get length() {
      return store.size
    },
    clear() {
      store.clear()
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null
    },
    removeItem(key: string) {
      store.delete(key)
    },
    setItem(key: string, value: string) {
      store.set(key, value)
    },
  }
}

describe('theme preference helpers', () => {
  it('validates known preference values', () => {
    expect(isThemePreference('light')).toBe(true)
    expect(isThemePreference('dark')).toBe(true)
    expect(isThemePreference('system')).toBe(true)
    expect(isThemePreference('blue')).toBe(false)
    expect(isThemePreference(null)).toBe(false)
  })

  it('reads stored preferences and falls back to system', () => {
    const storage = createMemoryStorage({ [THEME_STORAGE_KEY]: 'dark' })
    expect(readStoredThemePreference(storage)).toBe('dark')
    expect(readStoredThemePreference(createMemoryStorage())).toBe('system')
    expect(readStoredThemePreference(createMemoryStorage({ [THEME_STORAGE_KEY]: 'nope' }))).toBe('system')
    expect(readStoredThemePreference(null)).toBe('system')
  })

  it('persists explicit preferences and clears system preference', () => {
    const storage = createMemoryStorage()

    writeStoredThemePreference(storage, 'light')
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('light')

    writeStoredThemePreference(storage, 'dark')
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('dark')

    writeStoredThemePreference(storage, 'system')
    expect(storage.getItem(THEME_STORAGE_KEY)).toBeNull()
  })

  it('resolves system preference from prefers-color-scheme', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })

  it('cycles preference through system → light → dark → system', () => {
    expect(nextThemePreference('system')).toBe('light')
    expect(nextThemePreference('light')).toBe('dark')
    expect(nextThemePreference('dark')).toBe('system')
  })

  it('keeps bootstrap script aligned with the storage key', () => {
    expect(THEME_BOOTSTRAP_SCRIPT).toContain(THEME_STORAGE_KEY)
    expect(THEME_BOOTSTRAP_SCRIPT).toContain('data-theme')
    expect(THEME_BOOTSTRAP_SCRIPT).toContain('prefers-color-scheme')
  })
})
