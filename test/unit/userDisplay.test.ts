import { describe, expect, it } from 'vitest'
import {
  getUserAvatarUrl,
  getUserDisplayName,
  getUserEmail,
  getUserInitials,
} from '../../app/utils/userDisplay'

describe('userDisplay', () => {
  it('resolves display name and avatar from metadata with fallbacks', () => {
    expect(getUserDisplayName({
      user_metadata: { full_name: 'Ada Lovelace' },
      email: 'ada@example.com',
    })).toBe('Ada Lovelace')

    expect(getUserDisplayName({
      user_metadata: {},
      email: 'ada@example.com',
    })).toBe('ada')

    expect(getUserAvatarUrl({
      user_metadata: { avatar_url: 'https://example.com/a.png' },
    })).toBe('https://example.com/a.png')

    expect(getUserAvatarUrl({
      user_metadata: { picture: 'https://example.com/p.png' },
    })).toBe('https://example.com/p.png')
  })

  it('resolves a trimmed email or null when missing', () => {
    expect(getUserEmail({ email: 'ada@example.com' })).toBe('ada@example.com')
    expect(getUserEmail({ email: '  ada@example.com  ' })).toBe('ada@example.com')
    expect(getUserEmail({ email: '   ' })).toBeNull()
    expect(getUserEmail({ email: null })).toBeNull()
    expect(getUserEmail({})).toBeNull()
    expect(getUserEmail(null)).toBeNull()
  })

  it('builds initials from the display name', () => {
    expect(getUserInitials('Ada Lovelace')).toBe('AL')
    expect(getUserInitials('Prince')).toBe('PR')
    expect(getUserInitials('')).toBe('?')
  })
})
