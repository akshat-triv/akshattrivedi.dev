import { DEFAULT_POSITION } from 'chess.js'
import type {
  ChessBoardOrientation,
  ChessLastMove,
  ChessSquareId,
} from '~/utils/chessBoard'

/**
 * Deterministic FEN fixtures for board rendering review (no backend).
 * Mid-game is a common Open Game / Italian setup after 1.e4 e5 2.Nf3 Nc6.
 */
export const chessFenFixtures = {
  starting: DEFAULT_POSITION,
  midgame: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
  invalid: 'not-a-fen',
} as const

export type ChessFenFixtureKey = keyof typeof chessFenFixtures

/**
 * Read-only presentation cues for Phase 2.4 review (no interaction).
 * Selected black knight on c6 after White's Nf3; legal targets are a static fixture list.
 */
export const chessPresentationFixture = {
  fen: chessFenFixtures.midgame,
  orientation: 'black' as ChessBoardOrientation,
  selectedSquare: 'c6' as ChessSquareId,
  lastMove: {
    from: 'g1',
    to: 'f3',
  } satisfies ChessLastMove,
  // Actual legal knight destinations from c6 in this mid-game (own pieces block a7/d8/e5).
  legalTargets: [
    'a5',
    'b4',
    'b8',
    'd4',
    'e7',
  ] as const satisfies readonly ChessSquareId[],
}

export const chessDisabledPresentationFixture = {
  ...chessPresentationFixture,
  disabled: true as const,
}
