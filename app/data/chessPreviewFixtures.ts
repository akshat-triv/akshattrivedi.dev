import { DEFAULT_POSITION } from 'chess.js'
import type { ChessGameEngineOptions } from '~/utils/chessGameEngine'

/**
 * Local preview positions for Phase 3 interactive review.
 * White replies are predefined SAN (not an engine); missing keys leave White to move.
 */
export interface ChessPreviewFixture {
  id: string
  label: string
  options: ChessGameEngineOptions
}

/** Italian Game after 1.e4 e5 2.Nf3 Nc6 3.Bc4 — Black to move. */
export const CHESS_PREVIEW_MIDGAME_BLACK_FEN
  = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3'

export const chessPreviewFixtures = {
  startingBlack: {
    id: 'starting-black',
    label: 'Starting — after 1.e4 (your move)',
    options: {
      initialFen: DEFAULT_POSITION,
      history: ['e4'],
    },
  },
  midgameBlack: {
    id: 'midgame-black',
    label: 'Italian — after 3.Bc4 (your move)',
    options: {
      initialFen: CHESS_PREVIEW_MIDGAME_BLACK_FEN,
    },
  },
  promotion: {
    id: 'promotion',
    label: 'Promotion — Black pawn on c2',
    options: {
      initialFen: '4k3/8/8/8/8/8/2p5/4K3 b - - 0 1',
    },
  },
  castling: {
    id: 'castling',
    label: 'Castling — Black can castle either side',
    options: {
      initialFen: 'r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1',
    },
  },
  enPassant: {
    id: 'en-passant',
    label: 'En passant — Black can capture on d3',
    options: {
      initialFen: '4k3/8/8/8/3pP3/8/8/4K3 b - e3 0 1',
    },
  },
  check: {
    id: 'check',
    label: 'Check — Black king in check',
    options: {
      initialFen: '4k3/8/8/8/8/8/4Q3/4K3 b - - 0 1',
    },
  },
  checkmate: {
    id: 'checkmate',
    label: 'Checkmate — game over',
    options: {
      initialFen: '7k/6Q1/6K1/8/8/8/8/8 b - - 0 1',
    },
  },
  stalemate: {
    id: 'stalemate',
    label: 'Stalemate — game over',
    options: {
      initialFen: '7k/5P2/6K1/8/8/8/8/8 b - - 0 1',
    },
  },
} as const satisfies Record<string, ChessPreviewFixture>

export type ChessPreviewFixtureId = keyof typeof chessPreviewFixtures

export const chessPreviewFixtureList = (
  Object.entries(chessPreviewFixtures) as [ChessPreviewFixtureId, ChessPreviewFixture][]
).map(([key, fixture]) => ({ key, ...fixture }))

/**
 * Preferred White SAN replies keyed by FEN after a Black move.
 * Only used in local preview — never presented as live community play.
 */
export const chessPreviewWhiteReplies: Record<string, string> = {
  // After 1.e4 e5 → Nf3
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2': 'Nf3',
  // After 1.e4 c5 → Nf3
  'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2': 'Nf3',
  // Italian after 3.Bc4 …Nf6 → d3
  'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4': 'd3',
  // Italian after 3.Bc4 …a6 → d3
  'r1bqkbnr/1ppp1ppp/p1n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4': 'd3',
  // After Black O-O from castling fixture → O-O
  'r4rk1/8/8/8/8/8/8/R3K2R w KQ - 1 2': 'O-O',
  // After Black O-O-O → O-O
  '2kr3r/8/8/8/8/8/8/R3K2R w KQ - 1 2': 'O-O',
  // After Black en passant dxe3 → Kd2
  '4k3/8/8/8/8/4p3/8/4K3 w - - 0 2': 'Kd2',
  // After Black promotes on c1=Q → Kf2
  '4k3/8/8/8/8/8/8/2q1K3 w - - 0 2': 'Kf2',
}
