import type { Provider } from '@supabase/supabase-js'

export interface AuthProviderConfig {
  id: Provider
  label: string
  enabled: boolean
}

/**
 * Provider-independent registry. Only Google is enabled initially;
 * LinkedIn / X can be added later without redesigning sign-in callers.
 */
export const AUTH_PROVIDERS: readonly AuthProviderConfig[] = [
  {
    id: 'google',
    label: 'Continue with Google',
    enabled: true,
  },
] as const

export function getEnabledAuthProviders(): AuthProviderConfig[] {
  return AUTH_PROVIDERS.filter(provider => provider.enabled)
}

export function getAuthProvider(id: string): AuthProviderConfig | undefined {
  return AUTH_PROVIDERS.find(provider => provider.id === id)
}

export function isEnabledAuthProvider(id: string): id is Provider {
  return getAuthProvider(id)?.enabled === true
}
