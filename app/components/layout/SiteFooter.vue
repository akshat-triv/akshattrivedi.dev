<script setup lang="ts">
const year = new Date().getFullYear()
const { open: openPrivacyPolicy } = usePrivacyPolicy()
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <p class="site-footer__copy">
        © {{ year }} Akshat Trivedi
      </p>

      <button
        type="button"
        class="site-footer__privacy"
        data-testid="privacy-policy-trigger"
        @click="openPrivacyPolicy"
      >
        Privacy Policy
      </button>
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

.site-footer__privacy {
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

.site-footer__privacy:hover {
  color: var(--color-link);
}
</style>
