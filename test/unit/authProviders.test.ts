import { describe, expect, it } from 'vitest'
import {
  getAuthProvider,
  getEnabledAuthProviders,
  isEnabledAuthProvider,
} from '../../app/utils/authProviders'

describe('authProviders', () => {
  it('exposes only Google as enabled initially', () => {
    const enabled = getEnabledAuthProviders()
    expect(enabled).toHaveLength(1)
    expect(enabled[0]?.id).toBe('google')
    expect(enabled[0]?.enabled).toBe(true)

    expect(isEnabledAuthProvider('google')).toBe(true)
    expect(isEnabledAuthProvider('linkedin')).toBe(false)
    expect(getAuthProvider('google')?.label).toMatch(/Google/i)
  })
})
