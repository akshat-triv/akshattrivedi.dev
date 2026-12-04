<script setup lang="ts">
import { chessSection } from '~/data/chess'
import {
  chessInfoHistoryFixtures,
  chessInfoHistoryFixtureList,
  chessInfoStatsFixtures,
  chessInfoStatsFixtureList,
  chessInfoStatusFixtures,
  chessInfoStatusFixtureList,
  type ChessInfoHistoryFixture,
  type ChessInfoHistoryFixtureId,
  type ChessInfoStatsFixtureId,
  type ChessInfoStatusFixtureId,
} from '~/data/chessInfoFixtures'
import {
  chessPreviewFixtureList,
  chessPreviewFixtures,
  type ChessPreviewFixtureId,
} from '~/data/chessPreviewFixtures'
import type { ChessMoveIntent, ChessPiecePromotion } from '~/types/chess'
import type { ChessSquareId } from '~/utils/chessBoard'
import { buildChessGameStatusModel } from '~/utils/chessGameInfo'
import { isChessPreviewMode } from '~/utils/chessMode'

const runtimeConfig = useRuntimeConfig()

const { prefersReducedMotion } = useReducedMotion()

const showPreviewNotice = computed(() =>
  isChessPreviewMode(runtimeConfig.public.chessMode),
)

const activeFixtureId = ref<ChessPreviewFixtureId>('midgameBlack')
const statusOverrideId = ref<ChessInfoStatusFixtureId | 'live'>('live')
const historyOverrideId = ref<ChessInfoHistoryFixtureId | 'live'>('live')
const statsFixtureId = ref<ChessInfoStatsFixtureId>('sample')

// Section only mounts when chessMode is mock/live; composable must stay unconditional.
const game = useChessGame({
  ...chessPreviewFixtures.midgameBlack.options,
  playableSide: 'black',
  autoReplyWhite: true,
})

const boardRef = useTemplateRef<{ focusSquare: (square: ChessSquareId) => void }>('interactiveBoard')

const entranceClass = computed(() => {
  if (prefersReducedMotion.value) {
    return undefined
  }

  return 'animate__animated animate__fadeInUp'
})

const legalTargetSquares = computed(() =>
  showPreviewNotice.value
    ? game.legalTargets.value.map(target => target.to)
    : [],
)

const legalCaptureSquares = computed(() =>
  showPreviewNotice.value
    ? game.legalTargets.value
        .filter(target => target.isCapture)
        .map(target => target.to)
    : [],
)

const liveStatusModel = computed(() =>
  buildChessGameStatusModel({
    unavailable: !showPreviewNotice.value,
    unavailableMessage: chessSection.statusPlaceholder,
    view: showPreviewNotice.value ? game.view.value : null,
    message: showPreviewNotice.value ? game.previewMessage.value : null,
  }),
)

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
  if (historyOverrideId.value === 'live') {
    return null
  }

  return chessInfoHistoryFixtures[historyOverrideId.value]
})

const historyMoves = computed(() => {
  if (!showPreviewNotice.value) {
    return [] as string[]
  }

  if (!historyFixture.value) {
    return game.view.value.sanHistory
  }

  return [...historyFixture.value.moves]
})

const historyStartFullMove = computed(() => historyFixture.value?.startFullMove ?? 1)

const historyFirstMoveBy = computed(() => historyFixture.value?.firstMoveBy ?? 'white')

const historyEmptyMessage = computed(() =>
  historyFixture.value?.emptyMessage ?? chessSection.historyPlaceholder,
)

const statsFixture = computed(() => {
  if (!showPreviewNotice.value) {
    return chessInfoStatsFixtures.missing
  }

  return chessInfoStatsFixtures[statsFixtureId.value]
})

function onActivate(square: ChessSquareId) {
  if (!showPreviewNotice.value) {
    return
  }

  game.activateSquare(square)
}

function onMoveIntent(intent: ChessMoveIntent) {
  if (!showPreviewNotice.value) {
    return
  }

  game.submitMoveIntent(intent)
}

function onCancel() {
  if (!showPreviewNotice.value) {
    return
  }

  const pending = game.pendingPromotion.value
  game.cancelSelection()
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

  const pending = game.pendingPromotion.value
  game.confirmPromotion(promotion)
  if (pending) {
    nextTick(() => {
      boardRef.value?.focusSquare(pending.to)
    })
  }
}

function loadFixture(id: ChessPreviewFixtureId) {
  if (!showPreviewNotice.value) {
    return
  }

  activeFixtureId.value = id
  statusOverrideId.value = 'live'
  historyOverrideId.value = 'live'
  game.resetToOptions(chessPreviewFixtures[id].options)
}

function setStatusOverride(id: ChessInfoStatusFixtureId | 'live') {
  statusOverrideId.value = id
}

function setHistoryOverride(id: ChessInfoHistoryFixtureId | 'live') {
  historyOverrideId.value = id
}

function setStatsFixture(id: ChessInfoStatsFixtureId) {
  statsFixtureId.value = id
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

      <div
        v-if="showPreviewNotice"
        class="sr-only"
        aria-live="polite"
        data-testid="chess-announcer"
      >
        {{ game.announcement.value }}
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
              :fen="game.fen.value"
              orientation="black"
              interactive
              :disabled="game.view.value.isGameOver || !game.view.value.valid"
              :selected-square="game.selectedSquare.value"
              :last-move="game.lastMove.value"
              :legal-targets="legalTargetSquares"
              :legal-capture-targets="legalCaptureSquares"
              @activate="onActivate"
              @move-intent="onMoveIntent"
              @cancel="onCancel"
            />
            <ChessBoard
              v-else
              :label="chessSection.boardPlaceholderLabel"
            />

            <ChessPromotionDialog
              v-if="showPreviewNotice"
              :open="Boolean(game.pendingPromotion.value)"
              side="black"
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
              :announce="!showPreviewNotice || statusOverrideId !== 'live'"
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
              :stats="statsFixture.stats"
              :sample="statsFixture.sample"
              :white-label="chessSection.resultsWhiteLabel"
              :black-label="chessSection.resultsBlackLabel"
              :draws-label="chessSection.resultsDrawsLabel"
              :unavailable-message="chessSection.resultsPlaceholder"
              :sample-notice="chessSection.resultsSampleNotice"
            />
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
                :key="fixture.id"
                type="button"
                class="chess__fixture-button"
                :class="{ 'chess__fixture-button--active': activeFixtureId === fixture.id }"
                :data-fixture-id="fixture.id"
                @click="loadFixture(fixture.id as ChessPreviewFixtureId)"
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
                Live from board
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
                Live from board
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

            <p class="chess__fixture-group-label">
              Results
            </p>
            <div class="chess__fixture-list chess__fixture-list--compact">
              <button
                v-for="fixture in chessInfoStatsFixtureList"
                :key="fixture.key"
                type="button"
                class="chess__fixture-button"
                :class="{ 'chess__fixture-button--active': statsFixtureId === fixture.key }"
                :data-info-fixture="fixture.id"
                @click="setStatsFixture(fixture.key)"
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

.chess__fixture-button:hover {
  border-color: var(--color-accent);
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
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  text-decoration: none;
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
