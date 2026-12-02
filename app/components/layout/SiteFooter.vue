<script setup lang="ts">
import { socialLinks } from '~/data/social'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <p class="site-footer__copy">
        © {{ year }} Akshat Trivedi
      </p>

      <nav aria-label="Social profiles">
        <ul class="site-footer__links">
          <li
            v-for="link in socialLinks"
            :key="link.href"
          >
            <a
              :href="link.href"
              class="site-footer__link"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ link.label }}
            </a>
          </li>
        </ul>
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
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-5);
  max-width: var(--page-width);
  margin-inline: auto;
  padding: var(--space-5) var(--space-4);
}

.site-footer__copy {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.95rem;
}

.site-footer__links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.site-footer__link {
  font-weight: 500;
  text-decoration: none;
}

.site-footer__link:hover {
  text-decoration: underline;
}
</style>
