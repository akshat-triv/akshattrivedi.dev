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
  presentationFixtureHeading: string
  presentationFixtureLede: string
  presentationActiveLabel: string
  presentationDisabledLabel: string
  previewControlsHeading: string
  previewControlsLede: string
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
    'Local interactive preview only. Moves stay in this browser, are never submitted as community play, and results are not live.',
  boardPlaceholderLabel: 'Shared community chessboard',
  pieceFixtureHeading: 'Piece assets',
  pieceFixtureLede:
    'CC0 Sashité Western set — each of the 12 color and role combinations, shown on light and dark board tones.',
  positionFixtureHeading: 'Position fixtures',
  positionFixtureLede:
    'Starting position and invalid-FEN empty fallback, rendered from chess.js.',
  positionStartingLabel: 'Starting position',
  positionMidgameLabel: 'Mid-game fixture',
  positionInvalidLabel: 'Invalid FEN fallback (empty)',
  presentationFixtureHeading: 'Presentation states',
  presentationFixtureLede:
    'Fixture-only cues: selected square outline, last-move hatch, legal-target markers, and a disabled board.',
  presentationActiveLabel: 'Selected, last move, and legal targets',
  presentationDisabledLabel: 'Disabled board',
  previewControlsHeading: 'Preview fixtures',
  previewControlsLede:
    'Reset the local board to a deterministic position. White replies are predefined for this preview only.',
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
