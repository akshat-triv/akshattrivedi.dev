import { defineComponent, nextTick } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { useAuth } from '../../app/composables/useAuth'
import {
  AUTH_NEWSLETTER_OPT_IN_KEY,
  writeNewsletterOptIn,
} from '../../app/utils/authIntent'

const {
  subscribe,
  routeQuery,
} = vi.hoisted(() => ({
  subscribe: vi.fn(async () => ({ status: 'subscribed' as const })),
  routeQuery: {
    code: 'oauth-code',
  } as Record<string, string | undefined>,
}))

vi.mock('../../app/services/newsletter/httpNewsletterService', async (importOriginal) => {
  const actual = await importOriginal<
    typeof import('../../app/services/newsletter/httpNewsletterService')
  >()
  return {
    ...actual,
    createHttpNewsletterService: () => ({
      subscribe,
      unsubscribe: vi.fn(async () => ({ status: 'unsubscribed' as const })),
    }),
  }
})

mockNuxtImport('useRuntimeConfig', () => {
  return () => ({
    app: {
      baseURL: '/',
    },
    public: {
      siteUrl: 'https://akshattrivedi.dev',
      supabaseUrl: 'https://example.supabase.co',
      supabaseAnonKey: 'anon-key',
      newsletterApiBaseUrl: 'https://example.supabase.co/functions/v1/newsletter',
    },
  })
})

mockNuxtImport('useRoute', () => {
  return () => ({
    fullPath: '/blog/example',
    query: routeQuery,
  })
})

async function mountUseAuth(options?: {
  exchangeResult?: unknown
  exchangeError?: Error | null
}) {
  const state: { api?: ReturnType<typeof useAuth> } = {}

  const Wrapper = defineComponent({
    setup() {
      const nuxtApp = useNuxtApp()
      const supabase = nuxtApp.$supabase
      if (!supabase) {
        throw new Error('Expected configured Supabase client in test')
      }

      vi.spyOn(supabase.auth, 'exchangeCodeForSession').mockResolvedValue(
        (options?.exchangeResult ?? {
          data: {
            session: null,
            user: null,
          },
          error: options?.exchangeError ?? null,
        }) as never,
      )

      state.api = useAuth()
      return () => null
    },
  })

  await mountSuspended(Wrapper)
  await nextTick()

  if (!state.api) {
    throw new Error('useAuth did not initialize')
  }

  return state.api
}

describe('useAuth newsletter opt-in', () => {
  beforeEach(() => {
    subscribe.mockReset()
    subscribe.mockResolvedValue({ status: 'subscribed' })
    routeQuery.code = 'oauth-code'
    delete routeQuery.error
    delete routeQuery.error_description
    sessionStorage.clear()
  })

  it('subscribes the Google account email after a successful callback when opted in', async () => {
    writeNewsletterOptIn(sessionStorage, true)

    const auth = await mountUseAuth({
      exchangeResult: {
        data: {
          session: {
            access_token: 'token',
            user: { id: 'user-1', email: 'Reader@Example.com' },
          },
          user: { id: 'user-1', email: 'Reader@Example.com' },
        },
        error: null,
      },
    })
    const result = await auth.completeOAuthCallback()

    expect(result.ok).toBe(true)
    expect(subscribe).toHaveBeenCalledWith('reader@example.com')
    expect(sessionStorage.getItem(AUTH_NEWSLETTER_OPT_IN_KEY)).toBeNull()
  })

  it('does not subscribe when the opt-in flag is absent', async () => {
    const auth = await mountUseAuth({
      exchangeResult: {
        data: {
          session: {
            access_token: 'token',
            user: { id: 'user-1', email: 'reader@example.com' },
          },
          user: { id: 'user-1', email: 'reader@example.com' },
        },
        error: null,
      },
    })
    const result = await auth.completeOAuthCallback()

    expect(result.ok).toBe(true)
    expect(subscribe).not.toHaveBeenCalled()
  })

  it('still completes sign-in when newsletter subscribe fails', async () => {
    writeNewsletterOptIn(sessionStorage, true)
    subscribe.mockRejectedValueOnce(new Error('newsletter down'))

    const auth = await mountUseAuth({
      exchangeResult: {
        data: {
          session: {
            access_token: 'token',
            user: { id: 'user-1', email: 'reader@example.com' },
          },
          user: { id: 'user-1', email: 'reader@example.com' },
        },
        error: null,
      },
    })
    const result = await auth.completeOAuthCallback()

    expect(result.ok).toBe(true)
    expect(result.message).toBeNull()
    expect(subscribe).toHaveBeenCalledTimes(1)
  })
})
