<script setup lang="ts">
import type { ChessPiecePromotion } from '~/types/chess'
import { CHESS_PROMOTIONS } from '~/types/chess'
import type { ChessPieceCode } from '~/utils/chessPieces'
import { getChessPieceLabel } from '~/utils/chessPieces'

const props = withDefaults(defineProps<{
  open: boolean
  /** Promoting side for piece artwork — visitors promote Black. */
  side?: 'white' | 'black'
}>(), {
  side: 'black',
})

const emit = defineEmits<{
  select: [promotion: ChessPiecePromotion]
  cancel: []
}>()

const dialogRef = useTemplateRef<HTMLElement>('dialogEl')

const options = computed(() =>
  CHESS_PROMOTIONS.map((promotion) => {
    const code = `${props.side === 'white' ? 'w' : 'b'}${promotion}` as ChessPieceCode
    return {
      promotion,
      code,
      label: getChessPieceLabel(code),
    }
  }),
)

function focusableControls(): HTMLButtonElement[] {
  if (!dialogRef.value) {
    return []
  }

  return Array.from(
    dialogRef.value.querySelectorAll<HTMLButtonElement>('button:not([disabled])'),
  )
}

function focusFirstControl() {
  focusableControls()[0]?.focus()
}

watch(() => props.open, async (open) => {
  if (!open || typeof document === 'undefined') {
    return
  }

  await nextTick()
  focusFirstControl()
}, { immediate: true })

function onKeydown(event: KeyboardEvent) {
  if (!props.open) {
    return
  }

  if (event.key === 'Escape') {
    event.preventDefault()
    emit('cancel')
    return
  }

  if (event.key !== 'Tab') {
    return
  }

  const focusables = focusableControls()
  if (focusables.length === 0) {
    return
  }

  const first = focusables[0]!
  const last = focusables[focusables.length - 1]!
  const active = document.activeElement

  if (event.shiftKey) {
    if (active === first || !dialogRef.value?.contains(active)) {
      event.preventDefault()
      last.focus()
    }
    return
  }

  if (active === last) {
    event.preventDefault()
    first.focus()
  }
}
</script>

<template>
  <div
    v-if="open"
    ref="dialogEl"
    class="chess-promotion"
    role="dialog"
    aria-modal="true"
    aria-labelledby="chess-promotion-title"
    data-testid="chess-promotion-dialog"
    @keydown="onKeydown"
  >
    <div class="chess-promotion__panel">
      <h3
        id="chess-promotion-title"
        class="chess-promotion__title"
      >
        Promote pawn
      </h3>
      <p class="chess-promotion__lede">
        Choose a piece. The move is not applied until you confirm.
      </p>
      <div
        class="chess-promotion__options"
        role="group"
        aria-label="Promotion pieces"
      >
        <button
          v-for="option in options"
          :key="option.promotion"
          type="button"
          class="chess-promotion__option"
          :data-promotion="option.promotion"
          :aria-label="`Promote to ${option.label}`"
          @click="emit('select', option.promotion)"
        >
          <ChessPiece :code="option.code" />
          <span class="chess-promotion__option-label">{{ option.label }}</span>
        </button>
      </div>
      <button
        type="button"
        class="chess-promotion__cancel"
        data-testid="chess-promotion-cancel"
        @click="emit('cancel')"
      >
        Cancel
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.chess-promotion {
  position: absolute;
  inset: 0;
  z-index: 8;
  display: grid;
  place-items: center;
  padding: var(--space-3);
  background-color: color-mix(in srgb, var(--color-bg) 72%, transparent);
  backdrop-filter: blur(2px);
}

.chess-promotion__panel {
  width: min(100%, 16rem);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
  box-shadow: 0 0.75rem 1.75rem color-mix(in srgb, var(--color-text) 16%, transparent);
}

.chess-promotion__title {
  margin: 0 0 var(--space-2);
  font-size: 1rem;
}

.chess-promotion__lede {
  margin: 0 0 var(--space-4);
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.chess-promotion__options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
  margin-block-end: var(--space-4);
}

.chess-promotion__option {
  display: grid;
  justify-items: center;
  gap: var(--space-2);
  margin: 0;
  min-height: 2.75rem;
  padding: var(--space-3) var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-bg);
  color: var(--color-text);
  cursor: pointer;
}

.chess-promotion__option:hover {
  border-color: var(--color-accent);
}

.chess-promotion__option:focus-visible {
  outline: 0.18rem solid var(--color-focus);
  outline-offset: 0.12rem;
}

.chess-promotion__option :deep(.chess-piece) {
  width: 2.4rem;
  height: 2.4rem;
}

.chess-promotion__option-label {
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.chess-promotion__cancel {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  margin: 0;
  padding: var(--space-2) 0;
  border: 0;
  background: transparent;
  color: var(--color-link);
  font: inherit;
  cursor: pointer;
  text-decoration: underline;
}

.chess-promotion__cancel:focus-visible {
  outline: 0.18rem solid var(--color-focus);
  outline-offset: 0.12rem;
}

@media (prefers-reduced-motion: reduce) {
  .chess-promotion {
    backdrop-filter: none;
  }
}
</style>
