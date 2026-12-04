import { describe, expect, it } from 'vitest'
import { neighborSquareBlackFacing } from '../../app/utils/chessBoardNavigation'

describe('neighborSquareBlackFacing', () => {
  it('moves left toward the h-file and right toward the a-file', () => {
    expect(neighborSquareBlackFacing('e4', 'ArrowLeft')).toBe('f4')
    expect(neighborSquareBlackFacing('e4', 'ArrowRight')).toBe('d4')
  })

  it('moves up toward rank 1 and down toward rank 8', () => {
    expect(neighborSquareBlackFacing('e4', 'ArrowUp')).toBe('e3')
    expect(neighborSquareBlackFacing('e4', 'ArrowDown')).toBe('e5')
  })

  it('returns null at visual edges', () => {
    expect(neighborSquareBlackFacing('h1', 'ArrowLeft')).toBeNull()
    expect(neighborSquareBlackFacing('h1', 'ArrowUp')).toBeNull()
    expect(neighborSquareBlackFacing('a8', 'ArrowRight')).toBeNull()
    expect(neighborSquareBlackFacing('a8', 'ArrowDown')).toBeNull()
  })
})
