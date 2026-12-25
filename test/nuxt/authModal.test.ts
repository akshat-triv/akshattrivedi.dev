import { computed } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import AuthModal from '../../app/components/auth/Modal.vue'
import { newsletterCopy } from '../../app/data/newsletter'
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

const newsletterState = vi.hoisted(() => ({
  enabled: false,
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

mockNuxtImport('useNewsletter', () => {
  return () => ({
    isEnabled: computed(() => newsletterState.enabled),
  })
})

describe('AuthModal', () => {
  it('shows contextual copy and starts Google sign-in from the provider button', async () => {
    authState.open = true
    authState.context = { kind: 'clap' }
    authState.error = null
    authState.isConfigured = true
    authState.beginSignIn.mockClear()
    newsletterState.enabled = false

    const wrapper = await mountSuspended(AuthModal)
    await nextTick()

    const dialog = wrapper.get('[data-testid="auth-modal"]')
    expect((dialog.element as HTMLDialogElement).open).toBe(true)
    expect(wrapper.get('[data-testid="auth-modal-title"]').text()).toMatch(/like/i)
    expect(wrapper.find('[data-testid="auth-newsletter-opt-in"]').exists()).toBe(false)

    await wrapper.get('[data-testid="auth-provider-google"]').trigger('click')
    expect(authState.beginSignIn).toHaveBeenCalledWith({
      provider: 'google',
      intent: {
        kind: 'clap',
        path: undefined,
        articleId: undefined,
      },
      subscribeNewsletter: false,
    })
  })

  it('shows a default-checked newsletter opt-in when the newsletter is enabled', async () => {
    authState.open = true
    authState.context = { kind: 'signup' }
    authState.error = null
    authState.isConfigured = true
    authState.beginSignIn.mockClear()
    newsletterState.enabled = true

    const wrapper = await mountSuspended(AuthModal)
    await nextTick()

    const checkbox = wrapper.get('[data-testid="auth-newsletter-opt-in-input"]')
    expect(wrapper.get('[data-testid="auth-newsletter-opt-in"]').text())
      .toContain(newsletterCopy.authOptInLabel)
    expect((checkbox.element as HTMLInputElement).checked).toBe(true)

    await wrapper.get('[data-testid="auth-provider-google"]').trigger('click')
    expect(authState.beginSignIn).toHaveBeenCalledWith({
      provider: 'google',
      intent: {
        kind: 'signup',
        path: undefined,
        articleId: undefined,
      },
      subscribeNewsletter: true,
    })
  })

  it('passes subscribeNewsletter false when the opt-in checkbox is unchecked', async () => {
    authState.open = true
    authState.context = { kind: 'signup' }
    authState.beginSignIn.mockClear()
    newsletterState.enabled = true

    const wrapper = await mountSuspended(AuthModal)
    await nextTick()

    const checkbox = wrapper.get('[data-testid="auth-newsletter-opt-in-input"]')
    await checkbox.setValue(false)

    await wrapper.get('[data-testid="auth-provider-google"]').trigger('click')
    expect(authState.beginSignIn).toHaveBeenCalledWith({
      provider: 'google',
      intent: {
        kind: 'signup',
        path: undefined,
        articleId: undefined,
      },
      subscribeNewsletter: false,
    })
  })

  it('links to the privacy policy page and closes the auth modal', async () => {
    authState.open = true
    authState.context = { kind: 'signup' }
    authState.signingIn = false
    authState.closeAuthModal.mockClear()
    newsletterState.enabled = false

    const wrapper = await mountSuspended(AuthModal)
    const privacyLink = wrapper.get('[data-testid="auth-modal-privacy"]')

    expect(privacyLink.attributes('href')).toBe(`${PRIVACY_POLICY_PATH}/`)

    await privacyLink.trigger('click')
    expect(authState.closeAuthModal).toHaveBeenCalled()
  })
})
