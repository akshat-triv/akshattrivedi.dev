export interface ChessSectionCopy {
  heading: string
  lede: string
  previewNotice: string
  liveNotice: string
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
  serviceControlsHeading: string
  serviceControlsLede: string
  refreshLabel: string
  retryLabel: string
  infoFixturesHeading: string
  infoFixturesLede: string
  statusHeading: string
  statusPlaceholder: string
  historyHeading: string
  historyPlaceholder: string
  historyLabel: string
  resultsHeading: string
  resultsPlaceholder: string
  resultsWhiteLabel: string
  resultsBlackLabel: string
  resultsDrawsLabel: string
  resultsSampleNotice: string
  chessComHeading: string
  chessComLede: string
  chessComLabel: string
  chessComUrl: string
}

/** Anchor id for the homepage Your Move section (header Play chess target). */
export const CHESS_SECTION_ID = 'your-move'

/**
 * Homepage “Your Move” section copy and verified Chess.com profile.
 * Live scores and authoritative status arrive with later service integration.
 */
export const chessSection = {
  heading: 'Your Move.',
  lede:
    'When I\'m not writing code, you\'ll probably find me at a chessboard. I play White, and the visitors to this website collectively play Black. Make your move and come back to see how I respond.',
  previewNotice:
    'Mock service preview only. Moves are validated by an in-memory mock, stay on this device, and results are sample data — never live community play.',
  liveNotice:
    'Live community game. Visitors play Black together — the first accepted move becomes the community move. When it is White’s turn, refresh or wait for the board to update.',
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
  previewControlsHeading: 'Mock game fixtures',
  previewControlsLede:
    'Reset the mock service game to a deterministic position. White replies are predefined for this mock only.',
  serviceControlsHeading: 'Mock service controls',
  serviceControlsLede:
    'Refresh the authoritative snapshot, or queue a simulated failure for the next request.',
  refreshLabel: 'Refresh game',
  retryLabel: 'Retry / refresh',
  infoFixturesHeading: 'Info panel fixtures',
  infoFixturesLede:
    'Optionally override status/history presentation for visual review. Scores still come from the mock service unless marked unavailable.',
  statusHeading: 'Game status',
  statusPlaceholder: 'Status will appear here once the game is connected.',
  historyHeading: 'Moves',
  historyPlaceholder: 'Move history will appear here.',
  historyLabel: 'Move history',
  resultsHeading: 'Results',
  resultsPlaceholder: 'Cumulative results are unavailable.',
  resultsWhiteLabel: 'Owner (White)',
  resultsBlackLabel: 'Community (Black)',
  resultsDrawsLabel: 'Draws',
  resultsSampleNotice: 'Sample preview results — not live.',
  chessComHeading: 'Chess.com',
  chessComLede:
    'Prefer a one-on-one game instead of the community board? Connect with me on Chess.com.',
  chessComLabel: 'akshat_trivedi on Chess.com',
  chessComUrl: 'https://www.chess.com/member/akshat_trivedi',
} as const satisfies ChessSectionCopy
