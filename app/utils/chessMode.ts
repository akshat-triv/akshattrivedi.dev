export const CHESS_MODES = ['disabled', 'mock', 'live'] as const

export type ChessMode = (typeof CHESS_MODES)[number]

export const DEFAULT_CHESS_MODE: ChessMode = 'disabled'

export function parseChessMode(value: unknown): ChessMode {
  if (value === 'mock' || value === 'live' || value === 'disabled') {
    return value
  }

  return DEFAULT_CHESS_MODE
}

export function isChessSectionVisible(mode: unknown): boolean {
  const parsed = parseChessMode(mode)
  return parsed === 'mock' || parsed === 'live'
}

export function isChessPreviewMode(mode: unknown): boolean {
  return parseChessMode(mode) === 'mock'
}

export function isChessLiveMode(mode: unknown): boolean {
  return parseChessMode(mode) === 'live'
}
