import { DEFAULT_POSITION } from 'chess.js'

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
