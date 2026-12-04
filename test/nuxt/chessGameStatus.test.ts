import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ChessGameStatus from '../../app/components/chess/ChessGameStatus.vue'
import { chessInfoStatusFixtures } from '../../app/data/chessInfoFixtures'

describe('ChessGameStatus', () => {
  it.each(Object.values(chessInfoStatusFixtures))(
    'renders $id with the expected message and kind',
    async (fixture) => {
      const wrapper = await mountSuspended(ChessGameStatus, {
        props: {
          kind: fixture.kind,
          message: fixture.message,
          turn: fixture.turn,
          result: fixture.result,
        },
      })

      const status = wrapper.get('[data-testid="chess-status-message"]')
      expect(status.text()).toBe(fixture.message)
      expect(status.attributes('data-status-kind')).toBe(fixture.kind)
      expect(status.attributes('role')).toBe('status')
      expect(status.attributes('aria-live')).toBe('polite')
    },
  )

  it('can suppress the live region when a parent announcer is present', async () => {
    const wrapper = await mountSuspended(ChessGameStatus, {
      props: {
        kind: 'black-turn',
        message: 'Your move (Black).',
        announce: false,
      },
    })

    const status = wrapper.get('[data-testid="chess-status-message"]')
    expect(status.attributes('role')).toBeUndefined()
    expect(status.attributes('aria-live')).toBeUndefined()
  })
})
