import { describe, expect, it } from 'vitest'
import { portfolio } from '../../app/data/portfolio'

describe('portfolio identity', () => {
  it('exports name, role, and intro for the hero', () => {
    expect(portfolio.name).toBe('Akshat Trivedi')
    expect(portfolio.role).toMatch(/software engineer/i)
    expect(portfolio.role).toMatch(/full stack/i)
    expect(portfolio.intro.length).toBeGreaterThan(40)
    expect(portfolio.intro).toMatch(/maersk/i)
    expect(JSON.stringify(portfolio)).not.toMatch(/@/)
  })
})
