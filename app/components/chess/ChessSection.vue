<script setup lang="ts">
import { chessSection } from '~/data/chess'
import {
  chessInfoHistoryFixtures,
  chessInfoHistoryFixtureList,
  chessInfoStatusFixtures,
  chessInfoStatusFixtureList,
  type ChessInfoHistoryFixture,
  type ChessInfoHistoryFixtureId,
  type ChessInfoStatusFixtureId,
} from '~/data/chessInfoFixtures'
import {
  chessPreviewFixtureList,
  chessPreviewFixtures,
  type ChessPreviewFixtureId,
} from '~/data/chessPreviewFixtures'
import {
  createHttpChessService,
  normalizeChessApiBaseUrl,
} from '~/services/chess/httpChessService'
import {
  createMockChessService,
  type MockChessFailure,
  type MockChessService,
} from '~/services/chess/mockChessService'
import type { ChessService } from '~/services/chess/chessService'
import type { ChessMoveIntent, ChessPiecePromotion } from '~/types/chess'
import type { ChessSquareId } from '~/utils/chessBoard'
import { buildChessGameStatusModel } from '~/utils/chessGameInfo'
import {
  isChessLiveMode,
  isChessPreviewMode,
  parseChessMode,
} from '~/utils/chessMode'

const runtimeConfig = useRuntimeConfig()

const { prefersReducedMotion } = useReducedMotion()

const chessMode = computed(() => parseChessMode(runtimeConfig.public.chessMode))
const showPreviewNotice = computed(() => isChessPreviewMode(chessMode.value))
const isLiveMode = computed(() => isChessLiveMode(chessMode.value))

const liveApiBaseUrl = normalizeChessApiBaseUrl(runtimeConfig.public.chessApiBaseUrl)
const liveAnonKey = typeof runtimeConfig.public.chessApiAnonKey === 'string'
  ? runtimeConfig.public.chessApiAnonKey.trim()
  : ''
const configuredPollIntervalMs = Number(runtimeConfig.public.chessPollIntervalMs)
const livePollIntervalMs = Number.isFinite(configuredPollIntervalMs) && configuredPollIntervalMs > 0
  ? configuredPollIntervalMs
  : 30_000

const mockService: MockChessService | null = showPreviewNotice.value
  ? createMockChessService({
      latencyMs: 0,
      autoReplyDelayMs: 40,
      autoReplyWhite: true,
      allowEitherSide: false,
    })
  : null

const liveService: ChessService | null = isLiveMode.value && liveApiBaseUrl
  ? createHttpChessService({
      baseUrl: liveApiBaseUrl,
      anonKey: liveAnonKey || undefined,
      allowSubmit: false,
    })
  : null

const sessionService: ChessService | null = mockService ?? liveService
const hasLiveService = computed(() => isLiveMode.value && liveService !== null)
const usesSession = computed(() => showPreviewNotice.value || hasLiveService.value)

const session = useChessSession({
  service: sessionService,
  playableSide: 'black',
  whiteReplyRefreshDelayMs: 80,
  statsAreSample: showPreviewNotice.value,
  allowSubmit: showPreviewNotice.value,
  pollIntervalMs: hasLiveService.value ? livePollIntervalMs : 0,
})

const activeFixtureId = ref<ChessPreviewFixtureId>('midgameBlack')
const statusOverrideId = ref<ChessInfoStatusFixtureId | 'live'>('live')
const historyOverrideId = ref<ChessInfoHistoryFixtureId | 'live'>('live')

const boardRef = useTemplateRef<{ focusSquare: (square: ChessSquareId) => void }>('interactiveBoard')

const entranceClass = computed(() => {
  if (prefersReducedMotion.value) {
    return undefined
  }

  return 'animate__animated animate__fadeInUp'
})

const legalTargetSquares = computed(() =>
  showPreviewNotice.value
    ? session.legalTargets.value.map(target => target.to)
    : [],
)

const legalCaptureSquares = computed(() =>
  showPreviewNotice.value
    ? session.legalTargets.value
        .filter(target => target.isCapture)
        .map(target => target.to)
    : [],
)

const liveStatusModel = computed(() => {
  if (!usesSession.value) {
    return buildChessGameStatusModel({
      unavailable: true,
      unavailableMessage: isLiveMode.value
        ? 'Live chess API is not configured for this build.'
        : chessSection.statusPlaceholder,
      view: null,
      message: null,
    })
  }

  return buildChessGameStatusModel({
    unavailable: session.noGame.value && !session.loading.value,
    unavailableMessage: session.noGame.value
      ? session.statusText.value
      : chessSection.statusPlaceholder,
    view: !session.noGame.value ? session.view.value : null,
    message: session.statusText.value,
  })
})

const statusModel = computed(() => {
  if (!showPreviewNotice.value || statusOverrideId.value === 'live') {
    return liveStatusModel.value
  }

  const fixture = chessInfoStatusFixtures[statusOverrideId.value]
  return {
    kind: fixture.kind,
    turn: fixture.turn,
    result: fixture.result,
    message: fixture.message,
  }
})

const historyFixture = computed<ChessInfoHistoryFixture | null>(() => {
  if (!showPreviewNotice.value || historyOverrideId.value === 'live') {
    return null
  }

  return chessInfoHistoryFixtures[historyOverrideId.value]
})

const historyMoves = computed(() => {
  if (!usesSession.value) {
    return [] as string[]
  }

  if (!historyFixture.value) {
    return session.sanHistory.value
  }

  return [...historyFixture.value.moves]
})

const historyStartFullMove = computed(() =>
  historyFixture.value?.startFullMove ?? session.historyStartFullMove.value,
)

const historyFirstMoveBy = computed(() =>
  historyFixture.value?.firstMoveBy ?? session.historyFirstMoveBy.value,
)

const historyEmptyMessage = computed(() =>
  historyFixture.value?.emptyMessage ?? chessSection.historyPlaceholder,
)

const scoreboardStats = computed(() =>
  usesSession.value ? session.displayStats.value : null,
)

const mockFailureOptions: { id: string, label: string, failure: MockChessFailure }[] = [
  { id: 'fail-stale', label: 'Next: stale revision', failure: { type: 'stale-revision' } },
  { id: 'fail-invalid', label: 'Next: reject move', failure: { type: 'invalid-move' } },
  { id: 'fail-rate', label: 'Next: rate limit', failure: { type: 'rate-limited', retryAfterMs: 2000 } },
  { id: 'fail-timeout', label: 'Next: timeout', failure: { type: 'timeout' } },
  { id: 'fail-unavailable', label: 'Next: unavailable', failure: { type: 'unavailable' } },
  { id: 'fail-stats', label: 'Next: stats unavailable', failure: { type: 'stats-unavailable' } },
  { id: 'fail-no-game', label: 'Next: no game', failure: { type: 'game-null' } },
]

function onActivate(square: ChessSquareId) {
  if (!showPreviewNotice.value) {
    return
  }

  session.activateSquare(square)
}

function onMoveIntent(intent: ChessMoveIntent) {
  if (!showPreviewNotice.value) {
    return
  }

  session.submitMoveIntent(intent)
}

function onCancel() {
  if (!showPreviewNotice.value) {
    return
  }

  const pending = session.pendingPromotion.value
  session.cancelSelection()
  if (pending) {
    nextTick(() => {
      boardRef.value?.focusSquare(pending.from)
    })
  }
}

function onPromote(promotion: ChessPiecePromotion) {
  if (!showPreviewNotice.value) {
    return
  }

  const pending = session.pendingPromotion.value
  session.confirmPromotion(promotion)
  if (pending) {
    nextTick(() => {
      boardRef.value?.focusSquare(pending.to)
    })
  }
}

async function loadFixture(id: ChessPreviewFixtureId) {
  if (!showPreviewNotice.value || !mockService) {
    return
  }

  activeFixtureId.value = id
  statusOverrideId.value = 'live'
  historyOverrideId.value = 'live'
  mockService.reset({
    ...chessPreviewFixtures[id].options,
    autoReplyWhite: true,
    allowEitherSide: false,
    autoReplyDelayMs: 40,
    latencyMs: 0,
  })
  await session.refresh()
}

function setStatusOverride(id: ChessInfoStatusFixtureId | 'live') {
  statusOverrideId.value = id
}

function setHistoryOverride(id: ChessInfoHistoryFixtureId | 'live') {
  historyOverrideId.value = id
}

async function onRefresh() {
  if (!usesSession.value) {
    return
  }

  await session.refresh()
}

function queueFailure(failure: MockChessFailure) {
  mockService?.queueFailure(failure)
}
</script>

<template>
  <section
    class="chess"
    aria-labelledby="chess-heading"
    data-testid="chess-section"
  >
    <div
      class="chess__inner"
      :class="entranceClass"
    >
      <header class="chess__header">
        <h2 id="chess-heading">
          {{ chessSection.heading }}
        </h2>
        <p class="chess__lede">
          {{ chessSection.lede }}
        </p>
      </header>

      <p
        v-if="showPreviewNotice"
        class="chess__preview-notice"
        data-testid="chess-preview-notice"
        role="status"
      >
        {{ chessSection.previewNotice }}
      </p>
      <p
        v-else-if="isLiveMode"
        class="chess__preview-notice"
        data-testid="chess-live-notice"
        role="status"
      >
        {{ chessSection.liveReadOnlyNotice }}
      </p>

      <div
        v-if="usesSession"
        class="sr-only"
        aria-live="polite"
        data-testid="chess-announcer"
      >
        {{ session.announcement.value }}
      </div>

      <div class="chess__layout">
        <div
          class="chess__board-slot"
          data-testid="chess-board-slot"
        >
          <div class="chess__board-frame">
            <ChessBoard
              v-if="showPreviewNotice"
              ref="interactiveBoard"
              :label="chessSection.boardPlaceholderLabel"
              :fen="session.fen.value"
              orientation="black"
              interactive
              :disabled="session.boardDisabled.value"
              :selected-square="session.selectedSquare.value"
              :last-move="session.lastMove.value"
              :legal-targets="legalTargetSquares"
              :legal-capture-targets="legalCaptureSquares"
              @activate="onActivate"
              @move-intent="onMoveIntent"
              @cancel="onCancel"
            />
            <ChessBoard
              v-else-if="hasLiveService"
              :label="chessSection.boardPlaceholderLabel"
              :fen="session.fen.value"
              orientation="black"
              :disabled="true"
              :last-move="session.lastMove.value"
            />
            <ChessBoard
              v-else
              :label="chessSection.boardPlaceholderLabel"
            />

            <ChessPromotionDialog
              v-if="showPreviewNotice"
              :open="Boolean(session.pendingPromotion.value)"
              :side="session.view.value.turn"
              @select="onPromote"
              @cancel="onCancel"
            />
          </div>
        </div>

        <div class="chess__panel">
          <div
            class="chess__panel-block"
            data-testid="chess-status-panel"
          >
            <h3 class="chess__panel-heading">
              {{ chessSection.statusHeading }}
            </h3>
            <ChessGameStatus
              :kind="statusModel.kind"
              :message="statusModel.message"
              :turn="statusModel.turn"
              :result="statusModel.result"
              :announce="!usesSession || (showPreviewNotice && statusOverrideId !== 'live')"
            />
          </div>

          <div
            class="chess__panel-block"
            data-testid="chess-history-panel"
          >
            <h3 class="chess__panel-heading">
              {{ chessSection.historyHeading }}
            </h3>
            <ChessMoveHistory
              :moves="historyMoves"
              :start-full-move="historyStartFullMove"
              :first-move-by="historyFirstMoveBy"
              :empty-message="historyEmptyMessage"
              :label="chessSection.historyLabel"
            />
          </div>

          <div
            class="chess__panel-block"
            data-testid="chess-results-panel"
          >
            <h3 class="chess__panel-heading">
              {{ chessSection.resultsHeading }}
            </h3>
            <ChessScoreboard
              :stats="scoreboardStats"
              :sample="showPreviewNotice && session.statsAreSample && scoreboardStats !== null"
              :white-label="chessSection.resultsWhiteLabel"
              :black-label="chessSection.resultsBlackLabel"
              :draws-label="chessSection.resultsDrawsLabel"
              :unavailable-message="chessSection.resultsPlaceholder"
              :sample-notice="chessSection.resultsSampleNotice"
            />
          </div>

          <div
            v-if="hasLiveService"
            class="chess__panel-block"
            data-testid="chess-live-controls"
          >
            <h3 class="chess__panel-heading">
              Live game
            </h3>
            <p class="chess__panel-copy">
              Refresh to pull the latest community position and results. The board updates automatically while this section stays visible.
            </p>
            <div class="chess__fixture-list chess__fixture-list--compact">
              <button
                type="button"
                class="chess__fixture-button"
                data-testid="chess-live-refresh"
                :disabled="session.refreshing.value"
                @click="onRefresh"
              >
                {{ chessSection.refreshLabel }}
              </button>
            </div>
          </div>

          <div
            v-if="showPreviewNotice"
            class="chess__panel-block"
            data-testid="chess-service-controls"
          >
            <h3 class="chess__panel-heading">
              {{ chessSection.serviceControlsHeading }}
            </h3>
            <p class="chess__panel-copy">
              {{ chessSection.serviceControlsLede }}
            </p>
            <div class="chess__fixture-list chess__fixture-list--compact">
              <button
                type="button"
                class="chess__fixture-button"
                data-testid="chess-refresh"
                :disabled="session.refreshing.value || session.submitting.value"
                @click="onRefresh"
              >
                {{ chessSection.refreshLabel }}
              </button>
              <button
                type="button"
                class="chess__fixture-button"
                data-testid="chess-retry"
                :disabled="session.refreshing.value || session.submitting.value"
                @click="onRefresh"
              >
                {{ chessSection.retryLabel }}
              </button>
              <button
                v-for="option in mockFailureOptions"
                :key="option.id"
                type="button"
                class="chess__fixture-button"
                :data-mock-failure="option.id"
                @click="queueFailure(option.failure)"
              >
                {{ option.label }}
              </button>
            </div>
          </div>

          <div
            v-if="showPreviewNotice"
            class="chess__panel-block"
            data-testid="chess-preview-controls"
          >
            <h3 class="chess__panel-heading">
              {{ chessSection.previewControlsHeading }}
            </h3>
            <p class="chess__panel-copy">
              {{ chessSection.previewControlsLede }}
            </p>
            <div class="chess__fixture-list">
              <button
                v-for="fixture in chessPreviewFixtureList"
                :key="fixture.key"
                type="button"
                class="chess__fixture-button"
                :class="{ 'chess__fixture-button--active': activeFixtureId === fixture.key }"
                :data-fixture-id="fixture.id"
                @click="loadFixture(fixture.key)"
              >
                {{ fixture.label }}
              </button>
            </div>
          </div>

          <div
            v-if="showPreviewNotice"
            class="chess__panel-block"
            data-testid="chess-info-fixtures"
          >
            <h3 class="chess__panel-heading">
              {{ chessSection.infoFixturesHeading }}
            </h3>
            <p class="chess__panel-copy">
              {{ chessSection.infoFixturesLede }}
            </p>

            <p class="chess__fixture-group-label">
              Status
            </p>
            <div class="chess__fixture-list chess__fixture-list--compact">
              <button
                type="button"
                class="chess__fixture-button"
                :class="{ 'chess__fixture-button--active': statusOverrideId === 'live' }"
                data-info-fixture="status-live"
                @click="setStatusOverride('live')"
              >
                Live from service
              </button>
              <button
                v-for="fixture in chessInfoStatusFixtureList"
                :key="fixture.key"
                type="button"
                class="chess__fixture-button"
                :class="{ 'chess__fixture-button--active': statusOverrideId === fixture.key }"
                :data-info-fixture="fixture.id"
                @click="setStatusOverride(fixture.key)"
              >
                {{ fixture.label }}
              </button>
            </div>

            <p class="chess__fixture-group-label">
              History
            </p>
            <div class="chess__fixture-list chess__fixture-list--compact">
              <button
                type="button"
                class="chess__fixture-button"
                :class="{ 'chess__fixture-button--active': historyOverrideId === 'live' }"
                data-info-fixture="history-live"
                @click="setHistoryOverride('live')"
              >
                Live from service
              </button>
              <button
                v-for="fixture in chessInfoHistoryFixtureList"
                :key="fixture.key"
                type="button"
                class="chess__fixture-button"
                :class="{ 'chess__fixture-button--active': historyOverrideId === fixture.key }"
                :data-info-fixture="fixture.id"
                @click="setHistoryOverride(fixture.key)"
              >
                {{ fixture.label }}
              </button>
            </div>
          </div>

          <div
            class="chess__panel-block chess__panel-block--connect"
            data-testid="chess-connect-panel"
          >
            <h3 class="chess__panel-heading">
              {{ chessSection.chessComHeading }}
            </h3>
            <p class="chess__panel-copy">
              {{ chessSection.chessComLede }}
            </p>
            <a
              class="chess__chesscom-link"
              :href="chessSection.chessComUrl"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="chess-chesscom-link"
            >
              {{ chessSection.chessComLabel }}
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.chess {
  padding-block: var(--space-6) var(--space-7);
  border-block-start: 1px solid var(--color-border);
}

.chess__inner {
  max-width: var(--page-width);
  margin-inline: auto;
  padding-inline: var(--space-4);
}

.chess__header {
  margin-block-end: var(--space-5);
}

.chess__header h2 {
  margin: 0 0 var(--space-2);
}

.chess__lede {
  margin: 0;
  max-width: 40rem;
  color: var(--color-text-muted);
}

.chess__preview-notice {
  margin: 0 0 var(--space-5);
  max-width: 40rem;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-inline-start: 3px solid var(--color-accent);
  border-radius: var(--radius-md);
  background-color: var(--color-bg-accent);
  color: var(--color-text-muted);
  font-size: 0.95rem;
}

.chess__layout {
  display: grid;
  gap: var(--space-6);
  align-items: start;
}

.chess__board-slot {
  /* Width clamp + board aspect-ratio reserve space and limit layout shift. */
  width: min(100%, 28rem);
  margin-inline: auto;
}

.chess__board-frame {
  position: relative;
}

.chess__panel {
  display: grid;
  gap: var(--space-5);
}

.chess__panel-heading {
  margin: 0 0 var(--space-2);
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.chess__panel-copy {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.98rem;
}

.chess__panel-block--connect .chess__panel-copy {
  margin-block-end: var(--space-3);
}

.chess__fixture-group-label {
  margin: var(--space-4) 0 var(--space-2);
  color: var(--color-text);
  font-size: 0.8rem;
  font-weight: 600;
}

.chess__fixture-list {
  display: grid;
  gap: var(--space-2);
  margin-block-start: var(--space-3);
}

.chess__fixture-list--compact {
  margin-block-start: 0;
}

.chess__fixture-button {
  margin: 0;
  min-height: 2.75rem;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-bg);
  color: var(--color-text);
  font: inherit;
  font-size: 0.9rem;
  text-align: start;
  cursor: pointer;
}

.chess__fixture-button:hover:not(:disabled) {
  border-color: var(--color-accent);
}

.chess__fixture-button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.chess__fixture-button--active {
  border-color: var(--color-accent);
  background-color: var(--color-bg-accent);
}

.chess__fixture-button:focus-visible {
  outline: 0.18rem solid var(--color-focus);
  outline-offset: 0.12rem;
}

.chess__chesscom-link {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  text-decoration: none;
}

.chess__chesscom-link:focus-visible {
  outline: 0.18rem solid var(--color-focus);
  outline-offset: 0.12rem;
}

.chess__chesscom-link:hover {
  text-decoration: underline;
}

@media (min-width: 48rem) {
  .chess__layout {
    grid-template-columns: minmax(0, 28rem) minmax(0, 1fr);
    gap: var(--space-7);
  }

  .chess__board-slot {
    width: 100%;
    margin-inline: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .chess__inner {
    animation: none !important;
  }
}
</style>
