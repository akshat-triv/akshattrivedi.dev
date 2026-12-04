import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ChessScoreboard from '../../app/components/chess/ChessScoreboard.vue'
import { chessInfoStatsFixtures } from '../../app/data/chessInfoFixtures'
import { chessSection } from '../../app/data/chess'

describe('ChessScoreboard', () => {
  it('labels sample statistics and never presents them as live', async () => {
    const fixture = chessInfoStatsFixtures.sample
    const wrapper = await mountSuspended(ChessScoreboard, {
      props: {
        stats: fixture.stats,
        sample: fixture.sample,
        whiteLabel: chessSection.resultsWhiteLabel,
        blackLabel: chessSection.resultsBlackLabel,
        drawsLabel: chessSection.resultsDrawsLabel,
        sampleNotice: chessSection.resultsSampleNotice,
      },
    })

    const board = wrapper.get('[data-testid="chess-scoreboard"]')
    expect(board.attributes('data-sample')).toBe('true')
    expect(board.attributes('data-unavailable')).toBe('false')
    expect(wrapper.get('[data-testid="chess-scoreboard-sample-notice"]').text())
      .toBe(chessSection.resultsSampleNotice)
    expect(wrapper.get('[data-testid="chess-scoreboard-white"]').text()).toBe('3')
    expect(wrapper.get('[data-testid="chess-scoreboard-black"]').text()).toBe('1')
    expect(wrapper.get('[data-testid="chess-scoreboard-draws"]').text()).toBe('2')
  })

  it('uses neutral placeholders when statistics are missing', async () => {
    const wrapper = await mountSuspended(ChessScoreboard, {
      props: {
        stats: null,
        unavailableMessage: chessSection.resultsPlaceholder,
      },
    })

    const board = wrapper.get('[data-testid="chess-scoreboard"]')
    expect(board.attributes('data-unavailable')).toBe('true')
    expect(wrapper.get('[data-testid="chess-scoreboard-unavailable"]').text())
      .toBe(chessSection.resultsPlaceholder)
    expect(wrapper.get('[data-testid="chess-scoreboard-white"]').text()).toBe('—')
    expect(wrapper.get('[data-testid="chess-scoreboard-black"]').text()).toBe('—')
    expect(wrapper.get('[data-testid="chess-scoreboard-draws"]').text()).toBe('—')
    expect(wrapper.text()).not.toMatch(/\b0\b/)
  })

  it('can render explicit zeros without treating them as missing', async () => {
    const fixture = chessInfoStatsFixtures.zerosLiveShape
    const wrapper = await mountSuspended(ChessScoreboard, {
      props: {
        stats: fixture.stats,
        sample: fixture.sample,
        sampleNotice: chessSection.resultsSampleNotice,
      },
    })

    expect(wrapper.get('[data-testid="chess-scoreboard"]').attributes('data-unavailable'))
      .toBe('false')
    expect(wrapper.get('[data-testid="chess-scoreboard-white"]').text()).toBe('0')
    expect(wrapper.get('[data-testid="chess-scoreboard-black"]').text()).toBe('0')
    expect(wrapper.get('[data-testid="chess-scoreboard-draws"]').text()).toBe('0')
  })
})
