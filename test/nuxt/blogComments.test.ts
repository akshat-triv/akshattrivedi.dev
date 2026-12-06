import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import BlogComments from '../../app/components/blog/Comments.vue'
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

describe('BlogComments', () => {
  beforeEach(() => {
    authState.isAuthenticated = false
    authState.ready = true
    authState.accessToken = null
    authState.requestAuth.mockClear()
  })

  it('shows anonymous affordance and listed comments', async () => {
    const service = createMockEngagementService({
      initial: {
        'comments-anon': {
          comments: [
            {
              id: 'c1',
              body: 'Hello <script>alert(1)</script>',
              createdAt: '2026-12-06T00:00:00.000Z',
              updatedAt: null,
              author: { displayName: 'Ada', avatarUrl: null },
              isMine: false,
            },
          ],
        },
      },
    })

    const wrapper = await mountSuspended(BlogComments, {
      props: {
        slug: '/blog/comments-anon',
        service,
      },
    })

    await vi.waitFor(() => {
      expect(wrapper.get('[data-testid="comments-heading"]').text()).toBe('1 comment')
      expect(wrapper.get('[data-testid="comment-body"]').text()).toBe(
        'Hello <script>alert(1)</script>',
      )
    })

    expect(wrapper.find('[data-testid="comments-signin"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="comment-composer"]').exists()).toBe(false)
    // Escaped as text nodes — no executable script element from the body.
    expect(wrapper.find('[data-testid="comment-body"] script').exists()).toBe(false)

    await wrapper.get('[data-testid="comments-signin"]').trigger('click')
    expect(authState.requestAuth).toHaveBeenCalledWith({
      kind: 'comment',
      path: expect.stringContaining('/'),
      articleId: 'comments-anon',
    })
  })

  it('lets an authenticated user post a comment', async () => {
    authState.isAuthenticated = true
    authState.accessToken = 'aaa.bbb.ccc'

    const service = createMockEngagementService({
      resolveUserId: () => 'user-1',
      initial: { 'comments-auth': { comments: [] } },
    })

    const wrapper = await mountSuspended(BlogComments, {
      props: {
        slug: 'comments-auth',
        service,
      },
    })

    await vi.waitFor(() => {
      expect(wrapper.find('[data-testid="comment-composer"]').exists()).toBe(true)
    })

    await wrapper.get('[data-testid="comment-composer-input"]').setValue('Nice article')
    await wrapper.get('[data-testid="comment-composer"]').trigger('submit')

    await vi.waitFor(() => {
      expect(wrapper.get('[data-testid="comment-body"]').text()).toBe('Nice article')
      expect(wrapper.get('[data-testid="comments-heading"]').text()).toBe('1 comment')
    })
  })

  it('shows Deleted user and initials fallback', async () => {
    const service = createMockEngagementService({
      initial: {
        'comments-deleted': {
          comments: [
            {
              id: 'c-deleted',
              body: 'Still here',
              createdAt: '2026-12-01T00:00:00.000Z',
              updatedAt: null,
              author: { displayName: 'Deleted user', avatarUrl: null },
              isMine: false,
            },
          ],
        },
      },
    })

    const wrapper = await mountSuspended(BlogComments, {
      props: {
        slug: 'comments-deleted',
        service,
      },
    })

    await vi.waitFor(() => {
      expect(wrapper.get('[data-testid="comment-author"]').text()).toBe('Deleted user')
      expect(wrapper.text()).toContain('DU')
    })
  })
})
