export const CHESS_FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const
export const CHESS_RANKS = [1, 2, 3, 4, 5, 6, 7, 8] as const

export type ChessFile = (typeof CHESS_FILES)[number]
export type ChessRank = (typeof CHESS_RANKS)[number]
export type ChessSquareId = `${ChessFile}${ChessRank}`
export type ChessBoardTone = 'light' | 'dark'

export interface ChessBoardSquare {
  id: ChessSquareId
  file: ChessFile
  rank: ChessRank
  tone: ChessBoardTone
  /** File label on the visitor-facing bottom edge (rank 8 when Black-facing). */
  fileLabel: ChessFile | null
  /** Rank label on the visitor-facing left edge (h-file when Black-facing). */
  rankLabel: ChessRank | null
}

/**
 * a1 is dark. Light squares are those where file index + rank is even.
 */
export function isLightSquare(file: ChessFile, rank: ChessRank): boolean {
  const fileIndex = CHESS_FILES.indexOf(file)
  return (fileIndex + rank) % 2 === 0
}

/**
 * Black at the bottom for visitors: visual order is top→bottom ranks 1→8,
 * left→right files h→a. So h1 is top-left (light) and a8 is bottom-right (light).
 */
export function createBlackFacingSquares(): ChessBoardSquare[] {
  const squares: ChessBoardSquare[] = []

  for (const rank of CHESS_RANKS) {
    for (let fileIndex = CHESS_FILES.length - 1; fileIndex >= 0; fileIndex -= 1) {
      const file = CHESS_FILES[fileIndex]!
      const isLeftEdge = file === 'h'
      const isBottomEdge = rank === 8

      squares.push({
        id: `${file}${rank}`,
        file,
        rank,
        tone: isLightSquare(file, rank) ? 'light' : 'dark',
        fileLabel: isBottomEdge ? file : null,
        rankLabel: isLeftEdge ? rank : null,
      })
    }
  }

  return squares
}
