import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CHESS_MODE,
  isChessLiveMode,
  isChessPreviewMode,
  isChessSectionVisible,
  parseChessMode,
} from '../../app/utils/chessMode'

describe('chessMode', () => {
  it('defaults unknown values to disabled', () => {
    expect(DEFAULT_CHESS_MODE).toBe('disabled')
    expect(parseChessMode(undefined)).toBe('disabled')
    expect(parseChessMode('')).toBe('disabled')
    expect(parseChessMode('preview')).toBe('disabled')
  })

  it('accepts the supported public modes', () => {
    expect(parseChessMode('disabled')).toBe('disabled')
    expect(parseChessMode('mock')).toBe('mock')
    expect(parseChessMode('live')).toBe('live')
  })

  it('shows the section only for mock and live', () => {
    expect(isChessSectionVisible('disabled')).toBe(false)
    expect(isChessSectionVisible('mock')).toBe(true)
    expect(isChessSectionVisible('live')).toBe(true)
    expect(isChessSectionVisible('nope')).toBe(false)
  })

  it('treats only mock as preview labeling', () => {
    expect(isChessPreviewMode('mock')).toBe(true)
    expect(isChessPreviewMode('live')).toBe(false)
    expect(isChessPreviewMode('disabled')).toBe(false)
  })

  it('treats only live as live mode', () => {
    expect(isChessLiveMode('live')).toBe(true)
    expect(isChessLiveMode('mock')).toBe(false)
    expect(isChessLiveMode('disabled')).toBe(false)
  })
})
