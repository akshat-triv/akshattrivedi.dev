<script setup lang="ts">
import {
  PRIVACY_POLICY_HASH_TARGET,
  TERMS_OF_USE_HASH_TARGET,
} from '~/utils/legalDocuments'

const year = new Date().getFullYear()
const { open: openLegalDocument } = useLegalDocument()
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <p class="site-footer__copy">
        © {{ year }} Akshat Trivedi
      </p>

      <nav
        class="site-footer__legal"
        aria-label="Legal"
      >
        <a
          :href="PRIVACY_POLICY_HASH_TARGET"
          class="site-footer__legal-link"
          data-testid="privacy-policy-trigger"
          @click="openLegalDocument('privacy-policy')"
        >
          Privacy Policy
        </a>
        <a
          :href="TERMS_OF_USE_HASH_TARGET"
          class="site-footer__legal-link"
          data-testid="terms-of-use-trigger"
          @click="openLegalDocument('terms-of-use')"
        >
          Terms of Use
        </a>
      </nav>
    </div>
  </footer>
</template>

<style scoped lang="scss">
.site-footer {
  margin-block-start: auto;
  border-block-start: 1px solid var(--color-border);
  background-color: color-mix(in srgb, var(--color-bg) 92%, var(--color-surface));
}

.site-footer__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  max-width: var(--page-width);
  margin-inline: auto;
  padding: var(--space-5) var(--space-4);
}

.site-footer__copy {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.95rem;
}

.site-footer__legal {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2) var(--space-4);
}

.site-footer__legal-link {
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  font-size: 0.95rem;
  text-decoration: underline;
  text-decoration-thickness: 0.08em;
  text-underline-offset: 0.18em;
  transition: color var(--motion-duration) var(--motion-ease);
}

.site-footer__legal-link:hover {
  color: var(--color-link);
}
</style>
