<script setup lang="ts">
import { PRIVACY_POLICY_PATH } from '~/utils/legalDocuments'
import { toPublicPagePath } from '~/utils/normalizePageUrl'

const { openPrivacyPreferences, privacyApiReady, adsMode } = useAdConsent()

const showCmpControl = computed(
  () => adsMode.value === 'live' || privacyApiReady.value,
)

function onPrivacyChoicesClick() {
  const opened = openPrivacyPreferences()
  if (!opened && import.meta.client) {
    void navigateTo({ path: toPublicPagePath(PRIVACY_POLICY_PATH), hash: '#advertising' })
  }
}
</script>

<template>
  <button
    v-if="showCmpControl"
    type="button"
    class="privacy-choices"
    data-testid="privacy-choices"
    @click="onPrivacyChoicesClick"
  >
    Privacy choices
  </button>
  <NuxtLink
    v-else
    :to="{ path: PRIVACY_POLICY_PATH, hash: '#advertising' }"
    class="privacy-choices privacy-choices--link"
    data-testid="privacy-choices-fallback"
  >
    Advertising privacy
  </NuxtLink>
</template>

<style scoped lang="scss">
.privacy-choices {
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  font: inherit;
  font-size: 0.9rem;
  line-height: 1.5;
  text-decoration: underline;
  text-decoration-thickness: 0.08em;
  text-underline-offset: 0.18em;
  cursor: pointer;
  transition: color var(--motion-duration) var(--motion-ease);
}

.privacy-choices:hover {
  color: var(--color-link);
}

.privacy-choices--link {
  display: inline;
}
</style>
