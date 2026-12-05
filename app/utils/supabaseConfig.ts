export interface SupabasePublicConfigInput {
  supabaseUrl?: unknown
  supabaseAnonKey?: unknown
  chessApiAnonKey?: unknown
}

export interface ResolvedSupabasePublicConfig {
  url: string
  anonKey: string
  configured: boolean
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * Resolves the shared publishable Supabase URL and anon key.
 * Chess may still supply `chessApiAnonKey` as a temporary fallback.
 */
export function resolveSupabasePublicConfig(
  input: SupabasePublicConfigInput,
): ResolvedSupabasePublicConfig {
  const url = asTrimmedString(input.supabaseUrl).replace(/\/+$/, '')
  const anonKey = asTrimmedString(input.supabaseAnonKey)
    || asTrimmedString(input.chessApiAnonKey)

  return {
    url,
    anonKey,
    configured: url.length > 0 && anonKey.length > 0,
  }
}

/** Prefer shared anon key; fall back to legacy chess-only key. */
export function resolvePublishableAnonKey(input: SupabasePublicConfigInput): string {
  return resolveSupabasePublicConfig(input).anonKey
}

export function isSupabaseConfigured(input: SupabasePublicConfigInput): boolean {
  return resolveSupabasePublicConfig(input).configured
}
