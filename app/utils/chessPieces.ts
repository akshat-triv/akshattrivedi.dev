export const CHESS_PIECE_COLORS = ['w', 'b'] as const
export const CHESS_PIECE_ROLES = ['k', 'q', 'r', 'b', 'n', 'p'] as const

export type ChessPieceColor = (typeof CHESS_PIECE_COLORS)[number]
export type ChessPieceRole = (typeof CHESS_PIECE_ROLES)[number]
export type ChessPieceCode = `${ChessPieceColor}${ChessPieceRole}`

const COLOR_LABELS: Record<ChessPieceColor, string> = {
  w: 'White',
  b: 'Black',
}

const ROLE_LABELS: Record<ChessPieceRole, string> = {
  k: 'king',
  q: 'queen',
  r: 'rook',
  b: 'bishop',
  n: 'knight',
  p: 'pawn',
}

/** All 12 color/role combinations in a stable review order. */
export const CHESS_PIECE_CODES = CHESS_PIECE_COLORS.flatMap(color =>
  CHESS_PIECE_ROLES.map(role => `${color}${role}` as ChessPieceCode),
)

export function isChessPieceCode(value: string): value is ChessPieceCode {
  return (CHESS_PIECE_CODES as readonly string[]).includes(value)
}

export function getChessPieceColor(code: ChessPieceCode): ChessPieceColor {
  return code[0] as ChessPieceColor
}

export function getChessPieceRole(code: ChessPieceCode): ChessPieceRole {
  return code[1] as ChessPieceRole
}

export function getChessPieceLabel(code: ChessPieceCode): string {
  return `${COLOR_LABELS[getChessPieceColor(code)]} ${ROLE_LABELS[getChessPieceRole(code)]}`
}

export function getChessPieceAssetPath(code: ChessPieceCode): string {
  return `/images/chess/pieces/${code}.svg`
}
