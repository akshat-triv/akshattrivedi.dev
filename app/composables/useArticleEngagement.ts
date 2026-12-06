import type { EngagementService } from '~/services/engagement/engagementService'
import {
  engagementServiceErrorMessage,
  isEngagementServiceError,
} from '~/services/engagement/engagementService'
import { createHttpEngagementService } from '~/services/engagement/httpEngagementService'
import { createMockEngagementService } from '~/services/engagement/mockEngagementService'
import { consumePostLoginAction } from '~/utils/authIntent'
import {
  isValidEngagementSlug,
  toEngagementSlug,
} from '~/utils/engagementSlug'
import { resolvePublishableAnonKey } from '~/utils/supabaseConfig'

export type ArticleEngagementStatus
  = | 'idle'
    | 'loading'
    | 'ready'
    | 'error'

interface ArticleEngagementStore {
  status: ArticleEngagementStatus
  claps: number
  commentCount: number
  clapped: boolean
  errorMessage: string | null
  mutating: boolean
  pendingClapHandled: boolean
}

export interface UseArticleEngagementOptions {
  /** Article slug or path; normalized to bare slug (e.g. `my-article`). */
  slug: MaybeRefOrGetter<string>
  /** Test seam: inject a service instead of HTTP/mock resolution. */
  service?: EngagementService
}

/** Client-only in-flight loads (not serialized in useState). */
const loadPromises = new Map<string, Promise<void>>()

function createStore(): ArticleEngagementStore {
  return {
    status: 'idle',
    claps: 0,
    commentCount: 0,
    clapped: false,
    errorMessage: null,
    mutating: false,
    pendingClapHandled: false,
  }
}

/**
 * Client-side article clap/comment counts and clap mutations.
 * Shared per slug via `useState` so header + footer engagement bars stay in sync.
 */
export function useArticleEngagement(options: UseArticleEngagementOptions) {
  const runtimeConfig = useRuntimeConfig()
  const route = useRoute()
  const {
    session,
    ready: authReady,
    isAuthenticated,
    requestAuth,
  } = useAuth()

  const slug = computed(() => toEngagementSlug(toValue(options.slug)))
  const store = useState<ArticleEngagementStore>(
    `article-engagement:${toEngagementSlug(toValue(options.slug)) || 'invalid'}`,
    createStore,
  )

  const service = computed(() => {
    if (options.service) {
      return options.service
    }

    const baseUrl = String(runtimeConfig.public.engagementApiBaseUrl || '')
      .trim()
      .replace(/\/+$/, '')
    const anonKey = resolvePublishableAnonKey(runtimeConfig.public)

    if (baseUrl) {
      return createHttpEngagementService({
        baseUrl,
        anonKey: anonKey || undefined,
      })
    }

    return createMockEngagementService()
  })

  const isConfigured = computed(() => {
    if (options.service) {
      return true
    }
    return String(runtimeConfig.public.engagementApiBaseUrl || '').trim().length > 0
  })

  const accessToken = computed(() => session.value?.access_token ?? null)

  const returnPath = computed(() => {
    const fromRoute = route.fullPath.split('#')[0] ?? slug.value
    return fromRoute.startsWith('/') ? fromRoute : slug.value
  })

  function requestClapAuth(): void {
    requestAuth({
      kind: 'clap',
      path: returnPath.value,
      articleId: slug.value,
    })
  }

  async function refresh(): Promise<void> {
    if (!import.meta.client) {
      return
    }

    if (!isValidEngagementSlug(slug.value)) {
      store.value.status = 'error'
      store.value.errorMessage = 'Invalid article.'
      return
    }

    const existing = loadPromises.get(slug.value)
    if (existing) {
      await existing
      return
    }

    store.value.status = 'loading'
    store.value.errorMessage = null

    const loadPromise = (async () => {
      try {
        const engagement = await service.value.getEngagement(slug.value, {
          accessToken: accessToken.value,
        })
        store.value.claps = engagement.claps
        store.value.commentCount = engagement.commentCount
        store.value.clapped = Boolean(engagement.clapped)
        store.value.status = 'ready'
      }
      catch (error) {
        store.value.status = 'error'
        store.value.errorMessage = engagementServiceErrorMessage(error)
      }
      finally {
        loadPromises.delete(slug.value)
      }
    })()

    loadPromises.set(slug.value, loadPromise)
    await loadPromise
  }

  async function setClapped(desired: boolean): Promise<boolean> {
    if (!import.meta.client || store.value.mutating) {
      return false
    }

    if (!isAuthenticated.value || !accessToken.value) {
      requestClapAuth()
      return false
    }

    store.value.mutating = true
    store.value.errorMessage = null

    const previousClapped = store.value.clapped
    const previousClaps = store.value.claps
    store.value.clapped = desired
    if (desired !== previousClapped) {
      store.value.claps = Math.max(0, previousClaps + (desired ? 1 : -1))
    }

    try {
      const result = await service.value.setClap(
        slug.value,
        desired,
        accessToken.value,
      )
      store.value.clapped = result.clapped
      store.value.claps = result.claps
      store.value.status = 'ready'
      return true
    }
    catch (error) {
      store.value.clapped = previousClapped
      store.value.claps = previousClaps
      store.value.errorMessage = engagementServiceErrorMessage(error)

      if (isEngagementServiceError(error) && error.code === 'unauthorized') {
        requestClapAuth()
      }

      return false
    }
    finally {
      store.value.mutating = false
    }
  }

  async function toggleClap(): Promise<boolean> {
    if (!isAuthenticated.value) {
      requestClapAuth()
      return false
    }

    return setClapped(!store.value.clapped)
  }

  async function applyPendingClapIntent(): Promise<void> {
    if (!import.meta.client || store.value.pendingClapHandled) {
      return
    }

    if (!authReady.value || !isAuthenticated.value || !accessToken.value) {
      return
    }

    const action = consumePostLoginAction(window.sessionStorage)
    store.value.pendingClapHandled = true

    if (!action || action.kind !== 'clap') {
      return
    }

    if (toEngagementSlug(action.articleId) !== slug.value) {
      return
    }

    await setClapped(true)
  }

  function scrollToComments(): void {
    if (!import.meta.client) {
      return
    }

    const target = document.getElementById('comments')
    if (!target) {
      return
    }

    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    if (typeof target.focus === 'function') {
      try {
        target.focus({ preventScroll: true })
      }
      catch {
        // ignore
      }
    }
  }

  onMounted(() => {
    void (async () => {
      await refresh()
      await applyPendingClapIntent()
    })()
  })

  watch([authReady, isAuthenticated], (current, previous) => {
    if (!authReady.value) {
      return
    }

    const wasAuthenticated = previous?.[1]
    const becameAuthenticated = isAuthenticated.value && !wasAuthenticated
    const becameAnonymous = !isAuthenticated.value && wasAuthenticated

    if (becameAuthenticated || becameAnonymous) {
      void (async () => {
        loadPromises.delete(slug.value)
        if (store.value.status === 'ready' || store.value.status === 'error') {
          store.value.status = 'idle'
        }
        await refresh()
        if (becameAuthenticated) {
          await applyPendingClapIntent()
        }
        else {
          store.value.clapped = false
        }
      })()
    }
  })

  return {
    slug,
    status: computed(() => store.value.status),
    claps: computed(() => store.value.claps),
    commentCount: computed(() => store.value.commentCount),
    clapped: computed(() => store.value.clapped),
    errorMessage: computed(() => store.value.errorMessage),
    mutating: computed(() => store.value.mutating),
    isConfigured,
    refresh,
    toggleClap,
    setClapped,
    scrollToComments,
  }
}
