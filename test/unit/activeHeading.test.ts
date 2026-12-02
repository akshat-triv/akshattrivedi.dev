import { describe, expect, it } from 'vitest'
import { resolveActiveHeadingId } from '../../app/utils/activeHeading'

const positions = [
  { id: 'one', top: 20 },
  { id: 'two', top: 200 },
  { id: 'three', top: 500 },
]

describe('resolveActiveHeadingId', () => {
  it('returns null for an empty heading list', () => {
    expect(resolveActiveHeadingId([])).toBeNull()
  })

  it('selects the first heading before later sections cross the offset', () => {
    expect(resolveActiveHeadingId(positions, { offsetPx: 120 })).toBe('one')
  })

  it('selects the last heading whose top has crossed the offset', () => {
    expect(
      resolveActiveHeadingId(
        [
          { id: 'one', top: -40 },
          { id: 'two', top: 80 },
          { id: 'three', top: 400 },
        ],
        { offsetPx: 120 },
      ),
    ).toBe('two')
  })

  it('selects the last heading near the bottom of the page', () => {
    expect(
      resolveActiveHeadingId(
        [
          { id: 'one', top: -800 },
          { id: 'two', top: -400 },
          { id: 'three', top: -100 },
        ],
        {
          offsetPx: 120,
          scrollY: 1200,
          viewportHeight: 800,
          documentHeight: 2000,
        },
      ),
    ).toBe('three')
  })
})
