import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()
const docsJs = resolve(root, 'docs/chess-js-NOTICE.txt')
const docsPieces = resolve(root, 'docs/chess-pieces-NOTICE.txt')
const publicJs = resolve(root, 'public/notices/chess-js-NOTICE.txt')
const publicPieces = resolve(root, 'public/notices/chess-pieces-NOTICE.txt')
const piecesDir = resolve(root, 'public/images/chess/pieces')

const REQUIRED_PIECE_FILES = [
  'wk.svg', 'wq.svg', 'wr.svg', 'wb.svg', 'wn.svg', 'wp.svg',
  'bk.svg', 'bq.svg', 'br.svg', 'bb.svg', 'bn.svg', 'bp.svg',
] as const

describe('chess dependency and asset notices', () => {
  it('keeps chess.js BSD-2-Clause notice in docs and public notices', () => {
    for (const path of [docsJs, publicJs]) {
      expect(existsSync(path), path).toBe(true)
      const text = readFileSync(path, 'utf8')
      expect(text).toContain('BSD-2-Clause')
      expect(text).toContain('Jeff Hlywa')
      expect(text).toContain('chess.js@1.4.0')
    }

    expect(readFileSync(docsJs, 'utf8')).toBe(readFileSync(publicJs, 'utf8'))
  })

  it('keeps Sashité CC0 piece notice and all twelve SVG assets', () => {
    for (const path of [docsPieces, publicPieces]) {
      expect(existsSync(path), path).toBe(true)
      const text = readFileSync(path, 'utf8')
      expect(text).toContain('CC0')
      expect(text).toContain('Sashité')
    }

    expect(readFileSync(docsPieces, 'utf8')).toBe(readFileSync(publicPieces, 'utf8'))

    for (const file of REQUIRED_PIECE_FILES) {
      expect(existsSync(join(piecesDir, file)), file).toBe(true)
    }
  })

  it('does not introduce a repository open-source LICENSE for this feature', () => {
    expect(existsSync(resolve(root, 'LICENSE'))).toBe(false)
    expect(existsSync(resolve(root, 'LICENSE.md'))).toBe(false)
  })
})
