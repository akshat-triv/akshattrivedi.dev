import { computed, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import AuthModal from '../../app/components/auth/Modal.vue'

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
  openPrivacy: vi.fn(),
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

mockNuxtImport('usePrivacyPolicy', () => {
  return () => ({
    open: authState.openPrivacy,
    close: vi.fn(),
    isOpen: ref(false),
  })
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
    expect(wrapper.get('[data-testid="auth-modal-title"]').text()).toMatch(/clap/i)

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

  it('opens the privacy policy and closes the auth modal', async () => {
    authState.open = true
    authState.context = { kind: 'signup' }
    authState.openPrivacy.mockClear()
    authState.closeAuthModal.mockClear()

    const wrapper = await mountSuspended(AuthModal)
    await wrapper.get('[data-testid="auth-modal-privacy"]').trigger('click')

    expect(authState.closeAuthModal).toHaveBeenCalled()
    expect(authState.openPrivacy).toHaveBeenCalled()
  })
})
