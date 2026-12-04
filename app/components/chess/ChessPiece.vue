<script setup lang="ts">
import {
  getChessPieceAssetPath,
  getChessPieceLabel,
  type ChessPieceCode,
} from '~/utils/chessPieces'
import { resolvePublicAssetSrc } from '~/utils/site'

const props = withDefaults(defineProps<{
  code: ChessPieceCode
  /** When true, hide from the accessibility tree (square label carries meaning). */
  decorative?: boolean
}>(), {
  decorative: false,
})

const runtimeConfig = useRuntimeConfig()

const src = computed(() =>
  resolvePublicAssetSrc(
    getChessPieceAssetPath(props.code),
    runtimeConfig.app.baseURL,
  ),
)

const label = computed(() => getChessPieceLabel(props.code))
</script>

<template>
  <img
    class="chess-piece"
    :src="src"
    :alt="decorative ? '' : label"
    :aria-hidden="decorative ? 'true' : undefined"
    width="64"
    height="64"
    draggable="false"
    data-testid="chess-piece"
    :data-piece="code"
  >
</template>

<style scoped lang="scss">
.chess-piece {
  display: block;
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  pointer-events: none;
  user-select: none;
}
</style>
