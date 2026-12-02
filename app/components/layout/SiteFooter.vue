<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <p class="site-footer__copy">
        © {{ year }} Akshat Trivedi
      </p>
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
  max-width: var(--page-width);
  margin-inline: auto;
  padding: var(--space-5) var(--space-4);
}

.site-footer__copy {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.95rem;
}
</style>
