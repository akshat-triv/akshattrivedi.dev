import { describe, expect, it } from 'vitest'
import { formatArticleDate } from '../../app/utils/date'

describe('formatArticleDate', () => {
  it('formats ISO date-only strings as UTC calendar days', () => {
    expect(formatArticleDate('2026-12-01')).toBe('Dec 1, 2026')
    expect(formatArticleDate('2026-11-18')).toBe('Nov 18, 2026')
  })

  it('formats Date values with the same calendar style', () => {
    expect(formatArticleDate(new Date(Date.UTC(2026, 11, 1)))).toBe('Dec 1, 2026')
  })
})
