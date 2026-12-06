import { computed } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import AuthModal from '../../app/components/auth/Modal.vue'
import { PRIVACY_POLICY_PATH } from '../../app/utils/legalDocuments'

const authState = vi.hoisted(() => ({
  open: false,
  context: { kind: 'signup' as 'signup' | 'clap' | 'comment' },
  error: null as string | null,
  signingIn: false,
  isConfigured: true,
  providers: [{ id: 'google', label: 'Continue with Google', enabled: true }],
  beginSignIn: vi.fn(async () => true),
  closeAuthModal: vi.fn(),
  clearError: vi.fn(),
}))

mockNuxtImport('useAuth', () => {
  return () => {
    const authModalOpen = computed({
      get: () => authState.open,
      set: (value: boolean) => {
        authState.open = value
      },
    })

    return {
      authModalOpen,
      authModalContext: computed(() => authState.context),
      authError: computed(() => authState.error),
      signingIn: computed(() => authState.signingIn),
      providers: computed(() => authState.providers),
      isConfigured: computed(() => authState.isConfigured),
      beginSignIn: authState.beginSignIn,
      closeAuthModal: () => {
        authState.open = false
        authState.closeAuthModal()
      },
      clearError: authState.clearError,
    }
  }
})

describe('AuthModal', () => {
  it('shows contextual copy and starts Google sign-in from the provider button', async () => {
    authState.open = true
    authState.context = { kind: 'clap' }
    authState.error = null
    authState.isConfigured = true
    authState.beginSignIn.mockClear()

    const wrapper = await mountSuspended(AuthModal)
    await nextTick()

    const dialog = wrapper.get('[data-testid="auth-modal"]')
    expect((dialog.element as HTMLDialogElement).open).toBe(true)
    expect(wrapper.get('[data-testid="auth-modal-title"]').text()).toMatch(/like/i)

    await wrapper.get('[data-testid="auth-provider-google"]').trigger('click')
    expect(authState.beginSignIn).toHaveBeenCalledWith({
      provider: 'google',
      intent: {
        kind: 'clap',
        path: undefined,
        articleId: undefined,
      },
    })
  })

  it('links to the privacy policy page and closes the auth modal', async () => {
    authState.open = true
    authState.context = { kind: 'signup' }
    authState.signingIn = false
    authState.closeAuthModal.mockClear()

    const wrapper = await mountSuspended(AuthModal)
    const privacyLink = wrapper.get('[data-testid="auth-modal-privacy"]')

    expect(privacyLink.attributes('href')).toBe(PRIVACY_POLICY_PATH)

    await privacyLink.trigger('click')
    expect(authState.closeAuthModal).toHaveBeenCalled()
  })
})
