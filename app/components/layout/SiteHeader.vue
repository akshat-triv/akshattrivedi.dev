<script setup lang="ts">
import { CHESS_SECTION_ID } from '~/data/chess'
import { isChessSectionVisible } from '~/utils/chessMode'
import { toContentPath } from '~/utils/normalizePageUrl'
import { SITE_NAME, resolvePublicAssetSrc } from '~/utils/site'

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const { isAuthenticated } = useAuth()

const brandMarkSrc = computed(() =>
  resolvePublicAssetSrc('/favicon.svg', runtimeConfig.app.baseURL),
)

const showPlayChess = computed(() =>
  isChessSectionVisible(runtimeConfig.public.chessMode),
)

const showHeaderThemeToggle = computed(() => !isAuthenticated.value)

const playChessTo = {
  path: '/',
  hash: `#${CHESS_SECTION_ID}`,
} as const

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Blog', to: '/blog' },
] as const

function isActive(path: string) {
  const currentPath = toContentPath(route.path)
  if (path === '/') {
    return currentPath === '/'
  }

  return currentPath === path || currentPath.startsWith(`${path}/`)
}

function getScrollBehavior(): ScrollBehavior {
  if (import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'instant'
  }

  return 'smooth'
}

function onPlayChessClick(event: MouseEvent) {
  if (toContentPath(route.path) !== '/') {
    return
  }

  event.preventDefault()

  const target = document.getElementById(CHESS_SECTION_ID)
  if (!target) {
    return
  }

  target.scrollIntoView({
    behavior: getScrollBehavior(),
    block: 'start',
  })

  if (route.hash !== `#${CHESS_SECTION_ID}`) {
    void navigateTo(playChessTo, { replace: true })
  }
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

        <NuxtLink
          v-if="showPlayChess"
          :to="playChessTo"
          class="site-header__play-chess"
          data-testid="play-chess"
          aria-label="Play chess"
          @click="onPlayChessClick"
        >
          <svg
            class="site-header__play-chess-icon"
            viewBox="0 0 16 16"
            aria-hidden="true"
            focusable="false"
          >
            <rect
              width="16"
              height="16"
              rx="2"
              class="site-header__play-chess-light"
            />
            <path
              class="site-header__play-chess-dark"
              d="M4 0h4v4H4zm8 0h4v4h-4zM0 4h4v4H0zm8 0h4v4H8zM4 8h4v4H4zm8 0h4v4h-4zM0 12h4v4H0zm8 0h4v4H8z"
            />
            <rect
              class="site-header__play-chess-border"
              x="0.6"
              y="0.6"
              width="14.8"
              height="14.8"
              rx="1.6"
              fill="none"
              stroke-width="1.2"
            />
          </svg>
          <span class="site-header__play-chess-label">Play chess</span>
        </NuxtLink>

        <AuthHeaderControl />

        <LayoutThemeToggle
          v-if="showHeaderThemeToggle"
          class="site-header__theme"
        />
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

.site-header__play-chess {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-block-size: 2.5rem;
  padding-inline: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: transparent;
  color: var(--color-text);
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  transition:
    background-color var(--motion-duration) var(--motion-ease),
    border-color var(--motion-duration) var(--motion-ease),
    color var(--motion-duration) var(--motion-ease);
}

.site-header__play-chess:hover {
  border-color: var(--color-accent);
  background-color: var(--color-accent-muted);
  color: var(--color-accent);
}

.site-header__play-chess-icon {
  flex-shrink: 0;
  inline-size: 1.15rem;
  block-size: 1.15rem;
}

@media (max-width: 439.98px) {
  .site-header__play-chess {
    justify-content: center;
    inline-size: 2.5rem;
    padding-inline: 0;
    gap: 0;
  }

  .site-header__play-chess-label {
    display: none;
  }
}

.site-header__play-chess-light {
  fill: #f3efe6;
}

.site-header__play-chess-dark {
  fill: var(--color-board-square-dark);
}

.site-header__play-chess-border {
  stroke: var(--color-text-muted);
}

:global([data-theme='dark']) {
  .site-header__play-chess-light {
    fill: #d7dde6;
  }

  .site-header__play-chess-dark {
    fill: #5b6574;
  }
}

@media (prefers-color-scheme: dark) {
  :global(:root:not([data-theme='light']):not([data-theme='dark'])) {
    .site-header__play-chess-light {
      fill: #d7dde6;
    }

    .site-header__play-chess-dark {
      fill: #5b6574;
    }
  }
}
</style>
