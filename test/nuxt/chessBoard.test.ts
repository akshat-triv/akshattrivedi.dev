import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ChessBoard from '../../app/components/chess/ChessBoard.vue'
import { chessSection } from '../../app/data/chess'
import {
  chessFenFixtures,
  chessPresentationFixture,
} from '../../app/data/chessFixtures'

describe('ChessBoard', () => {
  it('renders a Black-facing empty board with stable square ids and coordinates', async () => {
    const wrapper = await mountSuspended(ChessBoard, {
      props: {
        label: chessSection.boardPlaceholderLabel,
      },
    })

    const board = wrapper.get('[data-testid="chess-board"]')
    const cells = wrapper.findAll('[data-square]')

    expect(board.attributes('role')).toBe('grid')
    expect(board.attributes('aria-label')).toBe(chessSection.boardPlaceholderLabel)
    expect(board.attributes('data-fen-valid')).toBe('false')
    expect(board.attributes('data-orientation')).toBe('black')
    expect(board.attributes('data-disabled')).toBe('false')
    expect(cells).toHaveLength(64)
    expect(wrapper.findAll('[data-testid="chess-piece"]')).toHaveLength(0)

    expect(cells[0]!.attributes('data-square')).toBe('h1')
    expect(cells[0]!.attributes('data-tone')).toBe('light')
    expect(cells[63]!.attributes('data-square')).toBe('a8')
    expect(cells[63]!.attributes('data-tone')).toBe('light')

    expect(wrapper.text()).toContain('1')
    expect(wrapper.text()).toContain('8')
    expect(wrapper.text()).toContain('h')
    expect(wrapper.text()).toContain('a')
    expect(wrapper.find('.chess-board__square--light').exists()).toBe(true)
    expect(wrapper.find('.chess-board__square--dark').exists()).toBe(true)
  })

  it('places starting-position pieces from a chess.js FEN fixture', async () => {
    const wrapper = await mountSuspended(ChessBoard, {
      props: {
        fen: chessFenFixtures.starting,
        label: chessSection.positionStartingLabel,
      },
    })

    expect(wrapper.get('[data-testid="chess-board"]').attributes('data-fen-valid'))
      .toBe('true')
    expect(wrapper.findAll('[data-testid="chess-piece"]')).toHaveLength(32)
    expect(wrapper.find('[data-square="e1"] [data-piece="wk"]').exists()).toBe(true)
    expect(wrapper.find('[data-square="e8"] [data-piece="bk"]').exists()).toBe(true)
    expect(wrapper.get('[data-square="e1"]').attributes('aria-label'))
      .toBe('e1, White king')
  })

  it('places mid-game pieces from a chess.js FEN fixture', async () => {
    const wrapper = await mountSuspended(ChessBoard, {
      props: {
        fen: chessFenFixtures.midgame,
        label: chessSection.positionMidgameLabel,
      },
    })

    expect(wrapper.find('[data-square="e4"] [data-piece="wp"]').exists()).toBe(true)
    expect(wrapper.find('[data-square="e5"] [data-piece="bp"]').exists()).toBe(true)
    expect(wrapper.find('[data-square="f3"] [data-piece="wn"]').exists()).toBe(true)
    expect(wrapper.find('[data-square="c6"] [data-piece="bn"]').exists()).toBe(true)
    expect(wrapper.find('[data-square="e2"] [data-testid="chess-piece"]').exists()).toBe(false)
  })

  it('falls back to an empty board for invalid FEN', async () => {
    const wrapper = await mountSuspended(ChessBoard, {
      props: {
        fen: chessFenFixtures.invalid,
        label: chessSection.positionInvalidLabel,
      },
    })

    expect(wrapper.get('[data-testid="chess-board"]').attributes('data-fen-valid'))
      .toBe('false')
    expect(wrapper.findAll('[data-testid="chess-piece"]')).toHaveLength(0)
  })

  it('renders selected, last-move, and legal-target cues from fixture props', async () => {
    const wrapper = await mountSuspended(ChessBoard, {
      props: {
        fen: chessPresentationFixture.fen,
        orientation: chessPresentationFixture.orientation,
        selectedSquare: chessPresentationFixture.selectedSquare,
        lastMove: chessPresentationFixture.lastMove,
        legalTargets: [...chessPresentationFixture.legalTargets, 'e5'],
        legalCaptureTargets: ['e5'],
        label: chessSection.presentationActiveLabel,
      },
    })

    const board = wrapper.get('[data-testid="chess-board"]')
    const selected = wrapper.get('[data-square="c6"]')
    const lastFrom = wrapper.get('[data-square="g1"]')
    const lastTo = wrapper.get('[data-square="f3"]')
    const legalQuiet = wrapper.get('[data-square="a5"]')
    const legalCapture = wrapper.get('[data-square="e5"]')

    expect(board.attributes('data-orientation')).toBe('black')
    expect(selected.attributes('data-selected')).toBe('true')
    expect(selected.attributes('tabindex')).toBe('0')
    expect(selected.attributes('aria-selected')).toBe('true')
    expect(selected.attributes('aria-label')).toContain('selected')
    expect(selected.classes()).toContain('chess-board__square--selected')

    expect(lastFrom.attributes('data-last-move')).toBe('true')
    expect(lastTo.attributes('data-last-move')).toBe('true')
    expect(lastTo.classes()).toContain('chess-board__square--last-move')

    expect(legalQuiet.attributes('data-legal')).toBe('true')
    expect(legalQuiet.classes()).toContain('chess-board__square--legal')
    expect(legalQuiet.find('.chess-board__legal-marker').exists()).toBe(true)
    expect(legalCapture.classes()).toContain('chess-board__square--legal-capture')
  })

  it('applies disabled presentation without focusable squares', async () => {
    const wrapper = await mountSuspended(ChessBoard, {
      props: {
        fen: chessPresentationFixture.fen,
        selectedSquare: chessPresentationFixture.selectedSquare,
        lastMove: chessPresentationFixture.lastMove,
        legalTargets: chessPresentationFixture.legalTargets,
        disabled: true,
        label: chessSection.presentationDisabledLabel,
      },
    })

    const board = wrapper.get('[data-testid="chess-board"]')

    expect(board.attributes('data-disabled')).toBe('true')
    expect(board.attributes('aria-disabled')).toBe('true')
    expect(board.classes()).toContain('chess-board--disabled')
    expect(wrapper.get('[data-square="c6"]').attributes('tabindex')).toBeUndefined()
  })

  it('keeps Black-facing layout even when white orientation is requested', async () => {
    const wrapper = await mountSuspended(ChessBoard, {
      props: {
        orientation: 'white',
        label: chessSection.boardPlaceholderLabel,
      },
    })

    const board = wrapper.get('[data-testid="chess-board"]')
    const cells = wrapper.findAll('[data-square]')

    expect(board.attributes('data-orientation-requested')).toBe('white')
    expect(board.attributes('data-orientation')).toBe('black')
    expect(cells[0]!.attributes('data-square')).toBe('h1')
    expect(cells[63]!.attributes('data-square')).toBe('a8')
  })
})
