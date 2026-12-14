<script setup lang="ts">
/**
 * Desktop-only left-rail advertisement shell for article pages.
 * Mock mode: local placeholder (no AdSense network).
 * Live mode: warm AdSense script (paused) for CMP, push only when consent allows.
 * Filled live units are never unmounted solely due to resize (AdSense policy).
 */
import {
  ADS_ROOT_FONT_SIZE_PX,
  ARTICLE_SIDEBAR_AD_MIN_VIEWPORT_REM,
  canFitArticleSidebarAd,
  canRequestLiveArticleSidebarAd,
  normalizeAdSenseClient,
  normalizeAdSenseSlot,
  parseAdsMode,
} from '~/utils/adsMode'

const props = defineProps<{
  /** Optional path override for live eligibility checks. */
  path?: string
}>()

const ARTICLE_SIDEBAR_AD_MIN_VIEWPORT_PX
  = ARTICLE_SIDEBAR_AD_MIN_VIEWPORT_REM * ADS_ROOT_FONT_SIZE_PX

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const { consentServing, ensureListeners, mayRequestLiveAds } = useAdConsent()
const { loadScript, pauseAdRequests } = useAdSense()

const adsMode = computed(() => parseAdsMode(runtimeConfig.public.adsMode))
const client = computed(() => normalizeAdSenseClient(runtimeConfig.public.adsenseClient))
const slot = computed(() => normalizeAdSenseSlot(runtimeConfig.public.adsenseSidebarSlot))
const articlePath = computed(() => props.path || route.path)

const viewportEligible = ref(false)
const unitFilled = ref(false)
const scriptWarm = ref(false)

const isMock = computed(() => adsMode.value === 'mock')
const isLive = computed(() => adsMode.value === 'live')

const showRail = computed(() => {
  if (unitFilled.value) {
    return true
  }

  if (!viewportEligible.value) {
    return false
  }

  if (isMock.value) {
    return true
  }

  // Live: keep a reserved rail while consent is unknown; hide if denied.
  if (isLive.value) {
    return consentServing.value !== 'denied'
  }

  return false
})

const liveUnitEnabled = computed(() => {
  if (!viewportEligible.value && !unitFilled.value) {
    return false
  }

  return canRequestLiveArticleSidebarAd({
    mode: adsMode.value,
    client: client.value,
    slot: slot.value,
    path: articlePath.value,
    viewportWidthPx: ARTICLE_SIDEBAR_AD_MIN_VIEWPORT_PX,
    consentServing: consentServing.value,
  }) && mayRequestLiveAds.value
})

const showReserved = computed(() =>
  isLive.value
  && viewportEligible.value
  && !liveUnitEnabled.value
  && consentServing.value === 'unknown'
  && !unitFilled.value,
)

function measureViewport() {
  if (!import.meta.client) {
    return
  }

  viewportEligible.value = canFitArticleSidebarAd(window.innerWidth)
}

function onResize() {
  if (unitFilled.value) {
    return
  }

  measureViewport()
}

async function warmLiveScript() {
  if (!import.meta.client || !isLive.value || !viewportEligible.value) {
    return
  }

  if (!client.value || scriptWarm.value) {
    return
  }

  ensureListeners()

  try {
    pauseAdRequests()
    await loadScript(client.value)
    scriptWarm.value = true
  }
  catch {
    scriptWarm.value = false
  }
}

function onUnitFilled() {
  unitFilled.value = true
}

onMounted(() => {
  measureViewport()
  window.addEventListener('resize', onResize, { passive: true })
  void warmLiveScript()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
})

watch(
  [viewportEligible, isLive, client],
  () => {
    void warmLiveScript()
  },
)
</script>

<template>
  <aside
    v-if="showRail"
    class="article-sidebar-ad"
    :class="{ 'article-sidebar-ad--live': isLive }"
    aria-label="Advertisement"
    data-testid="article-sidebar-ad"
  >
    <div class="article-sidebar-ad__sticky">
      <p class="article-sidebar-ad__label">
        Advertisement
      </p>

      <div
        v-if="isMock"
        class="article-sidebar-ad__unit"
        data-testid="article-sidebar-ad-mock"
        aria-hidden="true"
      >
        <span class="article-sidebar-ad__placeholder">
          Mock ad
          <span class="article-sidebar-ad__size">300 × 600</span>
        </span>
      </div>

      <ClientOnly v-else-if="isLive">
        <AdsAdSenseUnit
          v-if="liveUnitEnabled"
          :key="articlePath"
          :client="client"
          :ad-slot="slot"
          :enabled="liveUnitEnabled"
          @filled="onUnitFilled"
        />
        <div
          v-else-if="showReserved"
          class="article-sidebar-ad__unit article-sidebar-ad__unit--reserved"
          data-testid="article-sidebar-ad-reserved"
          aria-hidden="true"
        />
      </ClientOnly>
    </div>
  </aside>
</template>

<style scoped lang="scss">
// Mounting is gated in script (viewport / filled / consent). Avoid CSS
// `display: none` on live units — hiding a filled ad violates AdSense policy.
.article-sidebar-ad {
  position: absolute;
  inset-block: 0;
  inset-inline-start: calc(-1 * (18.75rem + var(--space-5)));
  z-index: 5;
  width: 18.75rem;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  pointer-events: none;
}

.article-sidebar-ad__sticky {
  position: sticky;
  inset-block-start: var(--header-offset);
  display: grid;
  gap: var(--space-2);
  width: 18.75rem;
  pointer-events: auto;
}

.article-sidebar-ad__label {
  margin: 0;
  font-family: var(--font-display);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.article-sidebar-ad__unit {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: 18.75rem;
  height: 37.5rem;
  padding: var(--space-4);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
  background-image:
    repeating-linear-gradient(
      -45deg,
      transparent,
      transparent 10px,
      color-mix(in srgb, var(--color-border) 55%, transparent) 10px,
      color-mix(in srgb, var(--color-border) 55%, transparent) 11px
    );
  color: var(--color-text-muted);
}

.article-sidebar-ad__unit--reserved {
  padding: 0;
  background-image: none;
  border-style: solid;
  border-color: var(--color-border);
}

.article-sidebar-ad__placeholder {
  display: grid;
  gap: var(--space-1);
  justify-items: center;
  text-align: center;
  font-size: 0.9rem;
  line-height: 1.4;
}

.article-sidebar-ad__size {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  letter-spacing: 0.02em;
}
</style>
