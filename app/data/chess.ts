export interface ChessSectionCopy {
  heading: string
  lede: string
  previewNotice: string
  boardPlaceholderLabel: string
  pieceFixtureHeading: string
  pieceFixtureLede: string
  positionFixtureHeading: string
  positionFixtureLede: string
  positionStartingLabel: string
  positionMidgameLabel: string
  positionInvalidLabel: string
  statusHeading: string
  statusPlaceholder: string
  historyHeading: string
  historyPlaceholder: string
  resultsHeading: string
  resultsPlaceholder: string
  chessComHeading: string
  chessComLede: string
  chessComLabel: string
  chessComUrl: string
}

/**
 * Homepage “Your Move” section copy and verified Chess.com profile.
 * Gameplay, scores, and live status arrive in later phases.
 */
export const chessSection = {
  heading: 'Your Move.',
  lede:
    'When I\'m not writing code, you\'ll probably find me at a chessboard. I play White, and the visitors to this website collectively play Black. Make your move and come back to see how I respond.',
  previewNotice:
    'Position preview only. Pieces come from chess.js FEN fixtures; the board is not interactive yet, and results are not live.',
  boardPlaceholderLabel: 'Shared community chessboard',
  pieceFixtureHeading: 'Piece assets',
  pieceFixtureLede:
    'CC0 Sashité Western set — each of the 12 color and role combinations, shown on light and dark board tones.',
  positionFixtureHeading: 'Position fixtures',
  positionFixtureLede:
    'The main board uses a mid-game chess.js FEN. Additional fixtures show the starting position and an invalid-FEN empty fallback.',
  positionStartingLabel: 'Starting position',
  positionMidgameLabel: 'Mid-game fixture',
  positionInvalidLabel: 'Invalid FEN fallback (empty)',
  statusHeading: 'Game status',
  statusPlaceholder: 'Status will appear here once the game is connected.',
  historyHeading: 'Moves',
  historyPlaceholder: 'Move history will appear here.',
  resultsHeading: 'Results',
  resultsPlaceholder: 'Cumulative results are unavailable in this preview.',
  chessComHeading: 'Chess.com',
  chessComLede: 'Prefer a one-on-one game? Find me on Chess.com.',
  chessComLabel: 'akshat_trivedi on Chess.com',
  chessComUrl: 'https://www.chess.com/member/akshat_trivedi',
} as const satisfies ChessSectionCopy
