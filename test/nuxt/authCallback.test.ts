import { describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import AuthCallbackPage from '../../app/pages/auth/callback.vue'

const {
  completeOAuthCallback,
  navigateTo,
} = vi.hoisted(() => ({
  completeOAuthCallback: vi.fn(async () => ({
    ok: true,
    path: '/blog',
    intent: null,
    message: null,
  })),
  navigateTo: vi.fn(async () => undefined),
}))

mockNuxtImport('useAuth', () => {
  return () => ({
    completeOAuthCallback,
    authError: { value: null },
    ready: { value: true },
    isConfigured: { value: true },
  })
})

mockNuxtImport('navigateTo', () => navigateTo)

mockNuxtImport('usePageSeo', () => {
  return () => undefined
})

describe('auth callback page', () => {
  it('exchanges the session and redirects to the resolved path', async () => {
    completeOAuthCallback.mockClear()
    navigateTo.mockClear()

    const wrapper = await mountSuspended(AuthCallbackPage)

    expect(wrapper.get('[data-testid="auth-callback"]').text()).toContain('Signing in')
    expect(completeOAuthCallback).toHaveBeenCalledTimes(1)

    await vi.waitFor(() => {
      expect(navigateTo).toHaveBeenCalledWith('/blog/', { replace: true })
    })
  })
})
