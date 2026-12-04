import { describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import ChessSection from '../../app/components/chess/ChessSection.vue'
import { chessSection } from '../../app/data/chess'

const SAMPLE_SNAPSHOT = {
  id: '99',
  revision: 2,
  initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
  turn: 'black' as const,
  status: 'active' as const,
  result: null,
  moves: [
    { ply: 1, san: 'e4', from: 'e2', to: 'e4' },
  ],
  updatedAt: '2026-12-04T12:00:00.000Z',
}

const AFTER_BLACK_MOVE = {
  ...SAMPLE_SNAPSHOT,
  revision: 3,
  fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
  turn: 'white' as const,
  moves: [
    { ply: 1, san: 'e4', from: 'e2', to: 'e4' },
    { ply: 2, san: 'e5', from: 'e7', to: 'e5' },
  ],
  updatedAt: '2026-12-05T12:00:00.000Z',
}

const SAMPLE_STATS = {
  whiteWins: 4,
  blackWins: 2,
  draws: 1,
}

mockNuxtImport('useRuntimeConfig', () => {
  return () => ({
    app: {
      baseURL: '/',
    },
    public: {
      siteUrl: 'https://akshattrivedi.dev',
      chessMode: 'live',
      chessApiBaseUrl: 'https://example.supabase.co/functions/v1/chess-server',
      chessApiAnonKey: 'test-anon',
      chessPollIntervalMs: 0,
    },
  })
})

async function settleLiveSession() {
  await flushPromises()
  await new Promise(resolve => setTimeout(resolve, 40))
  await flushPromises()
}

describe('ChessSection in live mode (Phase 8 Black submission)', () => {
  it('loads the live game and enables Black interaction without mock controls', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith('/api/chess/game')) {
        return new Response(JSON.stringify(SAMPLE_SNAPSHOT), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      if (url.endsWith('/api/chess/stats')) {
        return new Response(JSON.stringify(SAMPLE_STATS), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      throw new Error(`Unexpected URL: ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = await mountSuspended(ChessSection)
    await settleLiveSession()

    expect(wrapper.find('[data-testid="chess-live-notice"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="chess-preview-notice"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="chess-service-controls"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="chess-preview-controls"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="chess-info-fixtures"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="chess-scoreboard-sample-notice"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="chess-live-controls"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="chess-announcer"]').exists()).toBe(true)

    const board = wrapper.get('[data-testid="chess-board-slot"] [data-testid="chess-board"]')
    expect(board.attributes('data-interactive')).toBe('true')
    expect(board.attributes('data-fen-valid')).toBe('true')
    expect(wrapper.find('[data-testid="chess-board-slot"] [data-square="e4"] [data-piece="wp"]').exists())
      .toBe(true)
    expect(wrapper.get('[data-testid="chess-scoreboard-white"]').text()).toBe('4')
    expect(wrapper.get('[data-testid="chess-scoreboard-black"]').text()).toBe('2')
    expect(wrapper.get('[data-testid="chess-scoreboard-draws"]').text()).toBe('1')
    expect(wrapper.text()).toContain('e4')
    expect(wrapper.get('[data-testid="chess-live-notice"]').text())
      .toContain(chessSection.liveNotice)

    vi.unstubAllGlobals()
  })

  it('POSTs an accepted Black move and applies the authoritative snapshot', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.endsWith('/api/chess/game')) {
        return new Response(JSON.stringify(SAMPLE_SNAPSHOT), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      if (url.endsWith('/api/chess/stats')) {
        return new Response(JSON.stringify(SAMPLE_STATS), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      if (url.endsWith('/api/chess/games/99/moves') && init?.method === 'POST') {
        const body = JSON.parse(String(init.body)) as Record<string, unknown>
        expect(body).toMatchObject({
          expectedRevision: 2,
          from: 'e7',
          to: 'e5',
        })
        expect(typeof body.requestId).toBe('string')
        return new Response(JSON.stringify(AFTER_BLACK_MOVE), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      throw new Error(`Unexpected URL: ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = await mountSuspended(ChessSection)
    await settleLiveSession()

    await wrapper.get('[data-testid="chess-board-slot"] [data-square="e7"]').trigger('click')
    await wrapper.get('[data-testid="chess-board-slot"] [data-square="e5"]').trigger('click')
    await settleLiveSession()

    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/api/chess/games/99/moves')))
      .toBe(true)
    expect(wrapper.find('[data-testid="chess-board-slot"] [data-square="e5"] [data-piece="bp"]').exists())
      .toBe(true)
    expect(wrapper.text()).toContain('e5')

    vi.unstubAllGlobals()
  })
})
