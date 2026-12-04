import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  CHESS_PIECE_CODES,
  getChessPieceAssetPath,
  getChessPieceLabel,
  isChessPieceCode,
} from '../../app/utils/chessPieces'

const piecesDir = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../public/images/chess/pieces',
)

describe('chessPieces', () => {
  it('enumerates all 12 color and role combinations', () => {
    expect(CHESS_PIECE_CODES).toHaveLength(12)
    expect(new Set(CHESS_PIECE_CODES).size).toBe(12)
    expect(CHESS_PIECE_CODES).toEqual([
      'wk', 'wq', 'wr', 'wb', 'wn', 'wp',
      'bk', 'bq', 'br', 'bb', 'bn', 'bp',
    ])
  })

  it('maps each code to a public SVG path and accessible label', () => {
    for (const code of CHESS_PIECE_CODES) {
      expect(isChessPieceCode(code)).toBe(true)
      expect(getChessPieceAssetPath(code)).toBe(`/images/chess/pieces/${code}.svg`)
      expect(getChessPieceLabel(code)).toMatch(/^(White|Black) /)
    }

    expect(getChessPieceLabel('wk')).toBe('White king')
    expect(getChessPieceLabel('bn')).toBe('Black knight')
    expect(isChessPieceCode('xx')).toBe(false)
  })

  it('ships a local SVG file for every piece code', () => {
    for (const code of CHESS_PIECE_CODES) {
      expect(existsSync(join(piecesDir, `${code}.svg`))).toBe(true)
    }
  })
})
