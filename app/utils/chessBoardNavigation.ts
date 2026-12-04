import {
  CHESS_FILES,
  CHESS_RANKS,
  type ChessFile,
  type ChessRank,
  type ChessSquareId,
} from './chessBoard'

export type ChessBoardArrowKey
  = | 'ArrowUp'
    | 'ArrowDown'
    | 'ArrowLeft'
    | 'ArrowRight'

/**
 * Neighbor square in Black-facing visual orientation
 * (top→bottom ranks 1→8, left→right files h→a).
 */
export function neighborSquareBlackFacing(
  square: ChessSquareId,
  key: ChessBoardArrowKey,
): ChessSquareId | null {
  const file = square[0] as ChessFile
  const rank = Number(square[1]) as ChessRank
  const fileIndex = CHESS_FILES.indexOf(file)
  const rankIndex = CHESS_RANKS.indexOf(rank)

  if (fileIndex < 0 || rankIndex < 0) {
    return null
  }

  let nextFileIndex = fileIndex
  let nextRankIndex = rankIndex

  switch (key) {
    case 'ArrowLeft':
      // Visual left is toward the h-file.
      nextFileIndex = fileIndex + 1
      break
    case 'ArrowRight':
      nextFileIndex = fileIndex - 1
      break
    case 'ArrowUp':
      nextRankIndex = rankIndex - 1
      break
    case 'ArrowDown':
      nextRankIndex = rankIndex + 1
      break
  }

  const nextFile = CHESS_FILES[nextFileIndex]
  const nextRank = CHESS_RANKS[nextRankIndex]
  if (!nextFile || nextRank === undefined) {
    return null
  }

  return `${nextFile}${nextRank}`
}
