<script setup lang="ts">
import {
  PRIVACY_POLICY_PATH,
  TERMS_OF_USE_PATH,
} from '~/utils/legalDocuments'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <p class="site-footer__copy">
        © {{ year }} Akshat Trivedi. All rights reserved.
      </p>

      <nav
        class="site-footer__legal"
        aria-label="Legal"
      >
        <NuxtLink
          :to="PRIVACY_POLICY_PATH"
          class="site-footer__legal-link"
          data-testid="privacy-policy-trigger"
        >
          Privacy Policy
        </NuxtLink>
        <span
          class="site-footer__legal-sep"
          aria-hidden="true"
        >·</span>
        <NuxtLink
          :to="TERMS_OF_USE_PATH"
          class="site-footer__legal-link"
          data-testid="terms-of-use-trigger"
        >
          Terms of Use
        </NuxtLink>
        <span
          class="site-footer__legal-sep"
          aria-hidden="true"
        >·</span>
        <AdsPrivacyChoices />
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
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  max-width: var(--page-width);
  margin-inline: auto;
  padding: var(--space-6) var(--space-4);
  text-align: center;
}

.site-footer__copy {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.9rem;
  line-height: 1.5;
}

.site-footer__legal {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--space-2) var(--space-3);
}

.site-footer__legal-sep {
  color: var(--color-text-muted);
  font-size: 0.9rem;
  line-height: 1;
  user-select: none;
}

.site-footer__legal-link {
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  font-size: 0.9rem;
  line-height: 1.5;
  text-decoration: underline;
  text-decoration-thickness: 0.08em;
  text-underline-offset: 0.18em;
  transition: color var(--motion-duration) var(--motion-ease);
}

.site-footer__legal-link:hover {
  color: var(--color-link);
}

@media (min-width: 40rem) {
  .site-footer__inner {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-5) var(--space-4);
    text-align: start;
  }

  .site-footer__legal {
    justify-content: flex-end;
  }
}
</style>
