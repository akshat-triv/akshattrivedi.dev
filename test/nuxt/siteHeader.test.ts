import { computed } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import SiteHeader from '../../app/components/layout/SiteHeader.vue'
import { CHESS_SECTION_ID } from '../../app/data/chess'
import { withBase, withBasePage } from '../utils/paths'

const runtimeConfigState = vi.hoisted(() => ({
  chessMode: 'disabled' as 'disabled' | 'mock' | 'live',
}))

const authState = vi.hoisted(() => ({
  ready: true,
  isConfigured: true,
  isAuthenticated: false,
  signingIn: false,
  user: null as null | { email?: string, user_metadata?: Record<string, unknown> },
  requestAuth: vi.fn(() => true),
  signOut: vi.fn(async () => true),
}))

mockNuxtImport('useRuntimeConfig', () => {
  return () => ({
    app: {
      baseURL: '/',
    },
    public: {
      siteUrl: 'https://akshattrivedi.dev',
      get chessMode() {
        return runtimeConfigState.chessMode
      },
    },
  })
})

mockNuxtImport('useAuth', () => {
  return () => ({
    ready: computed(() => authState.ready),
    isConfigured: computed(() => authState.isConfigured),
    isAuthenticated: computed(() => authState.isAuthenticated),
    signingIn: computed(() => authState.signingIn),
    user: computed(() => authState.user),
    requestAuth: authState.requestAuth,
    signOut: authState.signOut,
  })
})

describe('SiteHeader', () => {
  it('links to home and blog and exposes an accessible theme toggle', async () => {
    runtimeConfigState.chessMode = 'disabled'
    authState.ready = true
    authState.isConfigured = true
    authState.isAuthenticated = false
    authState.requestAuth.mockClear()

    const wrapper = await mountSuspended(SiteHeader)

    const homeLinks = wrapper.findAll('a').filter(link => link.attributes('href') === withBase('/'))
    const blogLinks = wrapper.findAll('a').filter(link => link.attributes('href') === withBasePage('/blog'))
    const themeToggle = wrapper.get('[data-testid="theme-toggle"]')

    expect(homeLinks.length).toBeGreaterThanOrEqual(1)
    expect(homeLinks.some(link => /akshat trivedi/i.test(link.attributes('aria-label') ?? ''))).toBe(true)
    expect(blogLinks).toHaveLength(1)
    expect(blogLinks[0]?.text()).toBe('Blog')
    expect(wrapper.find('[data-testid="play-chess"]').exists()).toBe(false)
    expect(themeToggle.attributes('aria-label')).toMatch(/theme/i)
    expect(wrapper.find('[data-testid="auth-header-control"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="auth-sign-up"]').exists()).toBe(false)
  })

  it('shows a Play chess control before the theme control when chess is enabled', async () => {
    runtimeConfigState.chessMode = 'live'
    authState.isAuthenticated = false

    const wrapper = await mountSuspended(SiteHeader)

    const playChess = wrapper.get('[data-testid="play-chess"]')
    const themeToggle = wrapper.get('[data-testid="theme-toggle"]')

    expect(playChess.text()).toContain('Play chess')
    expect(playChess.attributes('href')).toBe(`/#${CHESS_SECTION_ID}`)
    expect(wrapper.find('[data-testid="auth-header-control"]').exists()).toBe(false)

    const actions = wrapper.get('.site-header__actions')
    const playIndex = actions.html().indexOf('data-testid="play-chess"')
    const themeIndex = actions.html().indexOf('data-testid="theme-toggle"')
    expect(playIndex).toBeGreaterThan(-1)
    expect(themeIndex).toBeGreaterThan(playIndex)
    expect(themeToggle.attributes('aria-label')).toMatch(/theme/i)
  })

  it('scrolls to the Your Move section when Play chess is activated on the homepage', async () => {
    runtimeConfigState.chessMode = 'mock'
    const scrollIntoView = vi.fn()
    const section = document.createElement('section')
    section.id = CHESS_SECTION_ID
    section.scrollIntoView = scrollIntoView
    document.body.appendChild(section)

    const wrapper = await mountSuspended(SiteHeader)
    await wrapper.get('[data-testid="play-chess"]').trigger('click')

    expect(scrollIntoView).toHaveBeenCalledTimes(1)
    expect(scrollIntoView).toHaveBeenCalledWith(
      expect.objectContaining({
        block: 'start',
      }),
    )

    section.remove()
  })

  it('shows an avatar menu when authenticated and keeps Sign up out of the header', async () => {
    runtimeConfigState.chessMode = 'disabled'
    authState.ready = true
    authState.isConfigured = true
    authState.isAuthenticated = true
    authState.user = {
      email: 'ada@example.com',
      user_metadata: {
        full_name: 'Ada Lovelace',
        avatar_url: '',
      },
    }
    authState.signOut.mockClear()

    const signedIn = await mountSuspended(SiteHeader)
    expect(signedIn.find('[data-testid="auth-sign-up"]').exists()).toBe(false)
    expect(signedIn.text()).not.toContain('Ada Lovelace')
    expect(signedIn.find('[data-testid="auth-account-menu"]').exists()).toBe(false)

    expect(signedIn.find('.site-header__theme').exists()).toBe(false)
    expect(signedIn.find('[data-testid="theme-toggle"]').exists()).toBe(false)

    await signedIn.get('[data-testid="auth-avatar-button"]').trigger('click')
    expect(signedIn.get('[data-testid="auth-header-identity"]').text()).toContain('Ada Lovelace')
    expect(signedIn.get('[data-testid="auth-header-email"]').text()).toBe('ada@example.com')
    expect(signedIn.get('[data-testid="auth-menu-appearance"]').text()).toContain('Appearance')
    expect(signedIn.get('[data-testid="auth-account-menu"]').find('[data-testid="theme-toggle"]').exists()).toBe(true)
    await signedIn.get('[data-testid="auth-sign-out"]').trigger('click')
    expect(authState.signOut).toHaveBeenCalledTimes(1)
  })

  it('hides auth controls when signed out or not ready', async () => {
    authState.ready = true
    authState.isConfigured = true
    authState.isAuthenticated = false

    const signedOut = await mountSuspended(SiteHeader)
    expect(signedOut.find('[data-testid="auth-header-control"]').exists()).toBe(false)

    authState.ready = false
    authState.isConfigured = false
    authState.isAuthenticated = false

    const notReady = await mountSuspended(SiteHeader)
    expect(notReady.find('[data-testid="auth-header-control"]').exists()).toBe(false)
  })
})
