<script setup lang="ts">
import { SITE_NAME, resolvePublicAssetSrc } from '~/utils/site'

const route = useRoute()
const runtimeConfig = useRuntimeConfig()

const brandMarkSrc = computed(() =>
  resolvePublicAssetSrc('/favicon.svg', runtimeConfig.app.baseURL),
)

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Blog', to: '/blog' },
] as const

function isActive(path: string) {
  if (path === '/') {
    return route.path === '/'
  }

  return route.path === path || route.path.startsWith(`${path}/`)
}
</script>

<template>
  <header class="site-header">
    <div class="site-header__inner">
      <NuxtLink
        to="/"
        class="site-header__brand"
        :aria-label="SITE_NAME"
      >
        <span
          class="site-header__brand-mark"
          aria-hidden="true"
          :style="{
            WebkitMaskImage: `url(${brandMarkSrc})`,
            maskImage: `url(${brandMarkSrc})`,
          }"
        />
      </NuxtLink>

      <div class="site-header__actions">
        <nav
          class="site-header__nav"
          aria-label="Primary"
        >
          <ul class="site-header__nav-list">
            <li
              v-for="item in navItems"
              :key="item.to"
            >
              <NuxtLink
                :to="item.to"
                class="site-header__nav-link"
                :aria-current="isActive(item.to) ? 'page' : undefined"
              >
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <LayoutThemeToggle class="site-header__theme" />
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss">
.site-header {
  position: sticky;
  top: 0;
  z-index: 20;
  border-block-end: 1px solid var(--color-border);
  background-color: color-mix(in srgb, var(--color-bg) 88%, transparent);
  backdrop-filter: blur(10px);
}

.site-header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-4);
  max-width: var(--page-width);
  margin-inline: auto;
  padding: var(--space-3) var(--space-4);
}

.site-header__brand {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  color: var(--color-text);
  text-decoration: none;
}

.site-header__brand:hover {
  color: var(--color-accent);
}

.site-header__brand-mark {
  display: block;
  inline-size: 3.2rem;
  block-size: 3.2rem;
  background-color: currentColor;
  mask-repeat: no-repeat;
  mask-position: center;
  mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: center;
  -webkit-mask-size: contain;
}

.site-header__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-1) var(--space-4);
  min-inline-size: 0;
}

.site-header__nav-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.site-header__nav-link {
  display: inline-flex;
  align-items: center;
  min-block-size: 2.5rem;
  padding-inline: var(--space-3);
  border-radius: var(--radius-md);
  color: var(--color-text-muted);
  font-weight: 500;
  text-decoration: none;
}

.site-header__nav-link:hover {
  color: var(--color-text);
  background-color: var(--color-accent-muted);
}

.site-header__nav-link[aria-current='page'] {
  color: var(--color-text);
  background-color: var(--color-accent-muted);
}
</style>
