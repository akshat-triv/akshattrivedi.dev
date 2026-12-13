export interface UserDisplayInput {
  user_metadata?: Record<string, unknown> | null
  email?: string | null
}

function asNonEmptyString(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null
  }

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

export function getUserDisplayName(user: UserDisplayInput | null | undefined): string {
  if (!user) {
    return 'Signed in'
  }

  const metadata = user.user_metadata ?? {}
  return asNonEmptyString(metadata.full_name)
    || asNonEmptyString(metadata.name)
    || asNonEmptyString(metadata.preferred_username)
    || asNonEmptyString(user.email)?.split('@')[0]
    || 'Signed in'
}

export function getUserAvatarUrl(user: UserDisplayInput | null | undefined): string | null {
  if (!user) {
    return null
  }

  const metadata = user.user_metadata ?? {}
  return asNonEmptyString(metadata.avatar_url)
    || asNonEmptyString(metadata.picture)
}

export function getUserEmail(user: UserDisplayInput | null | undefined): string | null {
  if (!user) {
    return null
  }

  return asNonEmptyString(user.email)
}

/**
 * Up to two initials from a display name (e.g. "Ada Lovelace" → "AL").
 */
export function getUserInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) {
    return '?'
  }

  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase()
  }

  const first = parts[0]![0] ?? ''
  const last = parts[parts.length - 1]![0] ?? ''
  return `${first}${last}`.toUpperCase()
}
