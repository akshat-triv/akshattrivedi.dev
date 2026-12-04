import type {
  ChessCumulativeStats,
  ChessGameResult,
  ChessGameStatusKind,
  ChessSide,
} from '~/types/chess'

/**
 * Deterministic fixtures for Phase 4 game-information UI review.
 * Sample statistics are labeled in the UI and must never be shown as live.
 */
export interface ChessInfoStatusFixture {
  id: string
  label: string
  kind: ChessGameStatusKind
  turn: ChessSide | null
  result: ChessGameResult | null
  message: string
}

export interface ChessInfoHistoryFixture {
  id: string
  label: string
  moves: readonly string[]
  startFullMove?: number
  firstMoveBy?: ChessSide
  emptyMessage?: string
}

export interface ChessInfoStatsFixture {
  id: string
  label: string
  /** `null` means unavailable — never coerce to zeros. */
  stats: ChessCumulativeStats | null
  /** When true, UI must label values as sample/preview. */
  sample: boolean
}

export const chessInfoStatusFixtures = {
  unavailable: {
    id: 'status-unavailable',
    label: 'Unavailable game',
    kind: 'unavailable',
    turn: null,
    result: null,
    message: 'Status will appear here once the game is connected.',
  },
  blackTurn: {
    id: 'status-black-turn',
    label: 'Black to move',
    kind: 'black-turn',
    turn: 'black',
    result: null,
    message: 'Your move (Black).',
  },
  whiteTurn: {
    id: 'status-white-turn',
    label: 'White to move',
    kind: 'white-turn',
    turn: 'white',
    result: null,
    message: 'Waiting for my next move.',
  },
  check: {
    id: 'status-check',
    label: 'Black in check',
    kind: 'check',
    turn: 'black',
    result: null,
    message: 'Black is in check — your move.',
  },
  finishedWhiteWin: {
    id: 'status-white-win',
    label: 'Finished — White wins',
    kind: 'terminal',
    turn: 'black',
    result: 'white-win',
    message: 'Checkmate — White wins.',
  },
  finishedBlackWin: {
    id: 'status-black-win',
    label: 'Finished — Black wins',
    kind: 'terminal',
    turn: 'white',
    result: 'black-win',
    message: 'Checkmate — Black wins.',
  },
  finishedDraw: {
    id: 'status-draw',
    label: 'Finished — draw',
    kind: 'terminal',
    turn: 'black',
    result: 'draw',
    message: 'Stalemate — draw.',
  },
} as const satisfies Record<string, ChessInfoStatusFixture>

export type ChessInfoStatusFixtureId = keyof typeof chessInfoStatusFixtures

export const chessInfoHistoryFixtures = {
  empty: {
    id: 'history-empty',
    label: 'Empty history',
    moves: [],
    emptyMessage: 'Move history will appear here.',
  },
  activeShort: {
    id: 'history-active-short',
    label: 'Active — short history',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'],
  },
  finished: {
    id: 'history-finished',
    label: 'Finished game history',
    moves: ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7#'],
  },
  long: {
    id: 'history-long',
    label: 'Long history (overflow)',
    moves: [
      'e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7',
      'Re1', 'b5', 'Bb3', 'd6', 'c3', 'O-O', 'h3', 'Nb8', 'd4', 'Nbd7',
      'c4', 'c6', 'cxb5', 'axb5', 'Nc3', 'Bb7', 'Bg5', 'b4', 'Nb1', 'h6',
      'Bh4', 'c5', 'dxe5', 'Nxe4', 'Bxe7', 'Qxe7', 'exd6', 'Qf6', 'Nbd2', 'Nxd6',
      'Nc4', 'Nxc4', 'Bxc4', 'Nb6', 'Ne5', 'Rae8', 'Bxf7+', 'Rxf7', 'Nxf7', 'Rxe1+',
      'Qxe1', 'Kxf7', 'Qe3', 'Qg5', 'Qxg5', 'hxg5', 'b3', 'Ke6', 'a3', 'Kd6',
      'axb4', 'cxb4', 'Ra5', 'Nd5', 'f3', 'Bc8', 'Kf2', 'Bf5', 'Ra7', 'g6',
    ],
  },
  startsBlack: {
    id: 'history-starts-black',
    label: 'History starting on Black',
    moves: ['e5', 'Nf3', 'Nc6'],
    startFullMove: 1,
    firstMoveBy: 'black',
  },
} as const satisfies Record<string, ChessInfoHistoryFixture>

export type ChessInfoHistoryFixtureId = keyof typeof chessInfoHistoryFixtures

export const chessInfoStatsFixtures = {
  sample: {
    id: 'stats-sample',
    label: 'Sample statistics',
    stats: {
      whiteWins: 3,
      blackWins: 1,
      draws: 2,
    },
    sample: true,
  },
  missing: {
    id: 'stats-missing',
    label: 'Missing statistics',
    stats: null,
    sample: false,
  },
  zerosLiveShape: {
    id: 'stats-zeros',
    label: 'Explicit zeros (not missing)',
    stats: {
      whiteWins: 0,
      blackWins: 0,
      draws: 0,
    },
    sample: true,
  },
} as const satisfies Record<string, ChessInfoStatsFixture>

export type ChessInfoStatsFixtureId = keyof typeof chessInfoStatsFixtures

/** Default mock preview panel: live board status/history + labeled sample scores. */
export const chessInfoPreviewDefaults = {
  statusSource: 'live' as const,
  historySource: 'live' as const,
  statsId: 'sample' as ChessInfoStatsFixtureId,
}

export const chessInfoStatusFixtureList = (
  Object.entries(chessInfoStatusFixtures) as [ChessInfoStatusFixtureId, ChessInfoStatusFixture][]
).map(([key, fixture]) => ({ key, ...fixture }))

export const chessInfoHistoryFixtureList = (
  Object.entries(chessInfoHistoryFixtures) as [ChessInfoHistoryFixtureId, ChessInfoHistoryFixture][]
).map(([key, fixture]) => ({ key, ...fixture }))

export const chessInfoStatsFixtureList = (
  Object.entries(chessInfoStatsFixtures) as [ChessInfoStatsFixtureId, ChessInfoStatsFixture][]
).map(([key, fixture]) => ({ key, ...fixture }))
