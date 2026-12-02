import { describe, expect, it } from 'vitest'
import { getPrefersReducedMotion } from '../../app/utils/reducedMotion'

describe('reduced motion helpers', () => {
  it('returns true when the reduce media query matches', () => {
    expect(getPrefersReducedMotion({ matches: true })).toBe(true)
  })

  it('returns false when the query does not match or is unavailable', () => {
    expect(getPrefersReducedMotion({ matches: false })).toBe(false)
    expect(getPrefersReducedMotion(null)).toBe(false)
    expect(getPrefersReducedMotion(undefined)).toBe(false)
  })
})
