<script setup lang="ts">
const route = useRoute()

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
      >
        Akshat Trivedi
      </NuxtLink>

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
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-4);
  max-width: var(--page-width);
  margin-inline: auto;
  padding: var(--space-3) var(--space-4);
}

.site-header__brand {
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--color-text);
  text-decoration: none;
}

.site-header__brand:hover {
  color: var(--color-accent);
}

.site-header__nav {
  flex: 1 1 auto;
  min-inline-size: 0;
}

.site-header__nav-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1);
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

.site-header__theme {
  margin-inline-start: auto;
}

@media (max-width: 30rem) {
  .site-header__inner {
    gap: var(--space-2);
  }

  .site-header__nav {
    order: 3;
    flex: 1 1 100%;
  }

  .site-header__nav-list {
    width: 100%;
  }

  .site-header__nav-link {
    flex: 1 1 auto;
    justify-content: center;
  }
}
</style>
