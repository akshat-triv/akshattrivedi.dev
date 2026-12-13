<script setup lang="ts">
import {
  getUserAvatarUrl,
  getUserDisplayName,
  getUserEmail,
  getUserInitials,
} from '~/utils/userDisplay'
import {
  PRIVACY_POLICY_PATH,
  TERMS_OF_USE_PATH,
} from '~/utils/legalDocuments'

const {
  user,
  ready,
  isConfigured,
  isAuthenticated,
  signOut,
  signingIn,
} = useAuth()

const displayName = computed(() => getUserDisplayName(user.value))
const email = computed(() => getUserEmail(user.value))
const avatarUrl = computed(() => getUserAvatarUrl(user.value))
const initials = computed(() => getUserInitials(displayName.value))
const avatarFailed = ref(false)
const menuOpen = ref(false)

const rootRef = useTemplateRef<HTMLElement>('rootRef')
const menuId = useId()

watch(avatarUrl, () => {
  avatarFailed.value = false
})

watch(isAuthenticated, (authenticated) => {
  if (!authenticated) {
    menuOpen.value = false
  }
})

const showControl = computed(() =>
  ready.value && isConfigured.value && isAuthenticated.value,
)

function toggleMenu() {
  menuOpen.value = !menuOpen.value
}

function closeMenu() {
  menuOpen.value = false
}

async function onSignOut() {
  closeMenu()
  await signOut()
}

function onAvatarError() {
  avatarFailed.value = true
}

function onDocumentPointerDown(event: PointerEvent) {
  const root = rootRef.value
  if (!root || !menuOpen.value) {
    return
  }

  if (event.target instanceof Node && !root.contains(event.target)) {
    closeMenu()
  }
}

function onDocumentKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && menuOpen.value) {
    closeMenu()
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  document.addEventListener('keydown', onDocumentKeydown)
})

onUnmounted(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  document.removeEventListener('keydown', onDocumentKeydown)
})
</script>

<template>
  <div
    v-if="showControl"
    ref="rootRef"
    class="auth-header"
    data-testid="auth-header-control"
  >
    <div class="auth-header__menu-wrap">
      <button
        type="button"
        class="auth-header__avatar-button"
        data-testid="auth-avatar-button"
        :aria-label="`Account menu for ${displayName}`"
        :aria-expanded="menuOpen"
        :aria-controls="menuId"
        @click="toggleMenu"
      >
        <span
          class="auth-header__avatar"
          aria-hidden="true"
        >
          <img
            v-if="avatarUrl && !avatarFailed"
            class="auth-header__avatar-image"
            :src="avatarUrl"
            alt=""
            width="28"
            height="28"
            decoding="async"
            referrerpolicy="no-referrer"
            @error="onAvatarError"
          >
          <span
            v-else
            class="auth-header__avatar-initials"
          >{{ initials }}</span>
        </span>
      </button>

      <div
        v-if="menuOpen"
        :id="menuId"
        class="auth-header__menu"
        data-testid="auth-account-menu"
        role="menu"
        :aria-label="`${displayName} account`"
      >
        <div
          class="auth-header__menu-identity"
          data-testid="auth-header-identity"
          role="none"
        >
          <span
            class="auth-header__menu-avatar"
            aria-hidden="true"
          >
            <img
              v-if="avatarUrl && !avatarFailed"
              class="auth-header__avatar-image"
              :src="avatarUrl"
              alt=""
              width="36"
              height="36"
              decoding="async"
              referrerpolicy="no-referrer"
              @error="onAvatarError"
            >
            <span
              v-else
              class="auth-header__menu-avatar-initials"
            >{{ initials }}</span>
          </span>
          <div class="auth-header__menu-text">
            <p class="auth-header__menu-name">
              {{ displayName }}
            </p>
            <p
              v-if="email"
              class="auth-header__menu-email"
              data-testid="auth-header-email"
            >
              {{ email }}
            </p>
          </div>
        </div>
        <div
          class="auth-header__menu-appearance"
          data-testid="auth-menu-appearance"
          role="none"
        >
          <span class="auth-header__menu-appearance-label">
            Appearance
          </span>
          <LayoutThemeToggle role="menuitem" />
        </div>
        <button
          type="button"
          class="auth-header__menu-sign-out"
          data-testid="auth-sign-out"
          role="menuitem"
          :disabled="signingIn"
          @click="onSignOut"
        >
          <svg
            class="auth-header__menu-sign-out-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M16 8l4 4-4 4M9 12h11"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span>Sign out</span>
        </button>
        <nav
          class="auth-header__menu-legal"
          aria-label="Legal"
          role="none"
        >
          <NuxtLink
            :to="PRIVACY_POLICY_PATH"
            class="auth-header__menu-legal-link"
            data-testid="auth-menu-privacy"
            role="menuitem"
            @click="closeMenu"
          >
            Privacy Policy
          </NuxtLink>
          <NuxtLink
            :to="TERMS_OF_USE_PATH"
            class="auth-header__menu-legal-link"
            data-testid="auth-menu-terms"
            role="menuitem"
            @click="closeMenu"
          >
            Terms of Use
          </NuxtLink>
        </nav>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.auth-header {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  min-inline-size: 0;
}

.auth-header__menu-wrap {
  position: relative;
}

.auth-header__avatar-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: 2.5rem;
  block-size: 2.5rem;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  color: var(--color-text);
  transition:
    background-color var(--motion-duration) var(--motion-ease),
    border-color var(--motion-duration) var(--motion-ease);
}

.auth-header__avatar-button:hover,
.auth-header__avatar-button[aria-expanded='true'] {
  border-color: var(--color-border);
  background-color: var(--color-accent-muted);
}

.auth-header__avatar {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  inline-size: 1.75rem;
  block-size: 1.75rem;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background-color: var(--color-accent-muted);
  color: var(--color-accent);
  font-size: 0.7rem;
  font-weight: 700;
  line-height: 1;
}

.auth-header__avatar-image {
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}

.auth-header__menu {
  position: absolute;
  inset-block-start: calc(100% + var(--space-2));
  inset-inline-end: 0;
  z-index: 30;
  display: grid;
  gap: var(--space-2);
  inline-size: max-content;
  min-inline-size: 16rem;
  max-inline-size: calc(100vw - 2rem);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
  box-shadow: 0 0.75rem 1.75rem color-mix(in srgb, var(--color-text) 14%, transparent);
}

.auth-header__menu-identity {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-inline-size: 0;
  padding-inline: var(--space-1);
  padding-bottom: var(--space-2);
  margin-bottom: var(--space-1);
  border-bottom: 1px solid var(--color-border);
}

.auth-header__menu-text {
  display: grid;
  gap: 0.15rem;
  min-inline-size: min-content;
}

.auth-header__menu-avatar {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  inline-size: 2.25rem;
  block-size: 2.25rem;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background-color: var(--color-accent-muted);
  color: var(--color-accent);
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1;
}

.auth-header__menu-avatar-initials {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.auth-header__menu-name {
  margin: 0;
  min-inline-size: 0;
  overflow: hidden;
  color: var(--color-text);
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.auth-header__menu-email {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.8rem;
  font-style: italic;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.auth-header__menu-appearance {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  min-block-size: 2.25rem;
  padding-inline: var(--space-2);
  margin-bottom: var(--space-1);
}

.auth-header__menu-appearance-label {
  color: var(--color-text);
  font-size: 0.9rem;
  font-weight: 500;
  line-height: 1.4;
}

.auth-header__menu-appearance :deep(.theme-toggle) {
  flex-shrink: 0;
  inline-size: 2.25rem;
  block-size: 2.25rem;
}

.auth-header__menu-sign-out {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-block-size: 2.25rem;
  padding-inline: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-bg);
  color: var(--color-text);
  font-weight: 500;
  transition:
    background-color var(--motion-duration) var(--motion-ease),
    border-color var(--motion-duration) var(--motion-ease),
    color var(--motion-duration) var(--motion-ease);
}

.auth-header__menu-sign-out-icon {
  flex-shrink: 0;
  inline-size: 1.05rem;
  block-size: 1.05rem;
}

.auth-header__menu-sign-out:hover:not(:disabled) {
  border-color: var(--color-accent);
  background-color: var(--color-accent-muted);
  color: var(--color-accent);
}

.auth-header__menu-sign-out:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.auth-header__menu-legal {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--space-1) var(--space-3);
  padding-block-start: var(--space-1);
}

.auth-header__menu-legal-link {
  color: var(--color-text-muted);
  font-size: 0.8rem;
  line-height: 1.4;
  text-decoration: none;
  transition: color var(--motion-duration) var(--motion-ease);
}

.auth-header__menu-legal-link:hover,
.auth-header__menu-legal-link:focus-visible {
  color: var(--color-link);
}
</style>
