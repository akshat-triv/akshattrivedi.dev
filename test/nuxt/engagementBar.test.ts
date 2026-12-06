import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import EngagementBar from '../../app/components/blog/EngagementBar.vue'
import { createMockEngagementService } from '../../app/services/engagement/mockEngagementService'

const authState = vi.hoisted(() => ({
  isAuthenticated: false,
  ready: true,
  accessToken: null as string | null,
  requestAuth: vi.fn(() => true),
}))

mockNuxtImport('useAuth', () => {
  return () => ({
    user: computed(() => (authState.isAuthenticated ? { id: 'user-1' } : null)),
    session: computed(() => (
      authState.isAuthenticated && authState.accessToken
        ? { access_token: authState.accessToken }
        : null
    )),
    ready: computed(() => authState.ready),
    isAuthenticated: computed(() => authState.isAuthenticated),
    requestAuth: authState.requestAuth,
  })
})

describe('BlogEngagementBar', () => {
  beforeEach(() => {
    authState.isAuthenticated = false
    authState.ready = true
    authState.accessToken = null
    authState.requestAuth.mockClear()
  })

  it('loads clap and comment counts from the injected service', async () => {
    const service = createMockEngagementService({
      initial: {
        demo: {
          claps: 4,
          comments: [
            {
              id: 'c1',
              body: 'Nice',
              createdAt: '2026-12-06T00:00:00.000Z',
              updatedAt: null,
              author: { displayName: 'Ada', avatarUrl: null },
              isMine: false,
            },
          ],
        },
      },
    })

    const wrapper = await mountSuspended(EngagementBar, {
      props: {
        slug: '/blog/demo',
        placement: 'header',
        service,
      },
    })

    await vi.waitFor(() => {
      expect(wrapper.get('[data-testid="engagement-clap-count"]').text()).toBe('4')
      expect(wrapper.get('[data-testid="engagement-comment-count"]').text()).toBe('1')
    })
  })

  it('opens auth for anonymous clap clicks without changing the count', async () => {
    const service = createMockEngagementService({
      initial: {
        demo: { claps: 2 },
      },
    })

    const wrapper = await mountSuspended(EngagementBar, {
      props: {
        slug: '/blog/demo',
        service,
      },
    })

    await vi.waitFor(() => {
      expect(wrapper.get('[data-testid="engagement-clap-count"]').text()).toBe('2')
    })

    await wrapper.get('[data-testid="engagement-clap"]').trigger('click')

    expect(authState.requestAuth).toHaveBeenCalledWith({
      kind: 'clap',
      path: expect.stringContaining('/'),
      articleId: 'demo',
    })
    expect(wrapper.get('[data-testid="engagement-clap-count"]').text()).toBe('2')
  })

  it('toggles clap when authenticated and updates the count', async () => {
    authState.isAuthenticated = true
    authState.accessToken = 'aaa.bbb.ccc'

    const service = createMockEngagementService({
      resolveUserId: () => 'user-1',
      initial: {
        demo: { claps: 0 },
      },
    })

    const wrapper = await mountSuspended(EngagementBar, {
      props: {
        slug: '/blog/demo',
        service,
      },
    })

    await vi.waitFor(() => {
      expect(wrapper.get('[data-testid="engagement-clap-count"]').text()).toBe('0')
    })

    await wrapper.get('[data-testid="engagement-clap"]').trigger('click')

    await vi.waitFor(() => {
      expect(wrapper.get('[data-testid="engagement-clap-count"]').text()).toBe('1')
      expect(wrapper.get('[data-testid="engagement-clap"]').attributes('aria-pressed')).toBe('true')
    })

    expect(authState.requestAuth).not.toHaveBeenCalled()
  })
})
