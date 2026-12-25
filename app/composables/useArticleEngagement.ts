import type { EngagementService, PublicComment } from '~/services/engagement/engagementService'
import {
  COMMENT_MAX_LENGTH,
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
import { toPublicPagePath } from '~/utils/normalizePageUrl'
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
  pendingPostLoginHandled: boolean
  comments: PublicComment[]
  commentsPage: number
  commentsHasMore: boolean
  commentsLoadingMore: boolean
  commentMutating: boolean
  commentError: string | null
  focusComposer: boolean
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
    pendingPostLoginHandled: false,
    comments: [],
    commentsPage: 1,
    commentsHasMore: false,
    commentsLoadingMore: false,
    commentMutating: false,
    commentError: null,
    focusComposer: false,
  }
}

/**
 * Client-side article clap/comment counts, clap mutations, and comments.
 * Shared per slug via `useState` so header + footer bars and comments stay in sync.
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
    const fromRoute = route.fullPath.split('#')[0] ?? `/blog/${slug.value}`
    const path = fromRoute.startsWith('/') ? fromRoute : `/blog/${slug.value}`
    return toPublicPagePath(path)
  })

  function requestClapAuth(): void {
    requestAuth({
      kind: 'clap',
      path: returnPath.value,
      articleId: slug.value,
    })
  }

  function requestCommentAuth(): void {
    requestAuth({
      kind: 'comment',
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
    store.value.commentError = null

    const loadPromise = (async () => {
      try {
        const engagement = await service.value.getEngagement(slug.value, {
          accessToken: accessToken.value,
          page: 1,
        })
        store.value.claps = engagement.claps
        store.value.commentCount = engagement.commentCount
        store.value.clapped = Boolean(engagement.clapped)
        store.value.comments = engagement.comments
        store.value.commentsPage = engagement.page
        store.value.commentsHasMore = engagement.hasMore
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

  async function loadMoreComments(): Promise<void> {
    if (!import.meta.client
      || store.value.commentsLoadingMore
      || !store.value.commentsHasMore) {
      return
    }

    store.value.commentsLoadingMore = true
    store.value.commentError = null

    try {
      const nextPage = store.value.commentsPage + 1
      const engagement = await service.value.getEngagement(slug.value, {
        accessToken: accessToken.value,
        page: nextPage,
      })
      const existingIds = new Set(store.value.comments.map(comment => comment.id))
      const appended = engagement.comments.filter(comment => !existingIds.has(comment.id))
      store.value.comments = [...store.value.comments, ...appended]
      store.value.commentsPage = engagement.page
      store.value.commentsHasMore = engagement.hasMore
      store.value.commentCount = engagement.commentCount
    }
    catch (error) {
      store.value.commentError = engagementServiceErrorMessage(error)
    }
    finally {
      store.value.commentsLoadingMore = false
    }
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

  async function createComment(body: string): Promise<boolean> {
    if (!import.meta.client || store.value.commentMutating) {
      return false
    }

    if (!isAuthenticated.value || !accessToken.value) {
      requestCommentAuth()
      return false
    }

    const trimmed = body.trim()
    if (trimmed.length < 1 || trimmed.length > COMMENT_MAX_LENGTH) {
      store.value.commentError
        = `Comment must be between 1 and ${COMMENT_MAX_LENGTH} characters.`
      return false
    }

    store.value.commentMutating = true
    store.value.commentError = null

    try {
      const comment = await service.value.createComment(
        slug.value,
        trimmed,
        accessToken.value,
      )
      store.value.comments = [comment, ...store.value.comments]
      store.value.commentCount += 1
      return true
    }
    catch (error) {
      store.value.commentError = engagementServiceErrorMessage(error)
      if (isEngagementServiceError(error) && error.code === 'unauthorized') {
        requestCommentAuth()
      }
      return false
    }
    finally {
      store.value.commentMutating = false
    }
  }

  async function editComment(commentId: string, body: string): Promise<boolean> {
    if (!import.meta.client || store.value.commentMutating || !accessToken.value) {
      return false
    }

    const trimmed = body.trim()
    if (trimmed.length < 1 || trimmed.length > COMMENT_MAX_LENGTH) {
      store.value.commentError
        = `Comment must be between 1 and ${COMMENT_MAX_LENGTH} characters.`
      return false
    }

    store.value.commentMutating = true
    store.value.commentError = null

    try {
      const updated = await service.value.editComment(
        slug.value,
        commentId,
        trimmed,
        accessToken.value,
      )
      store.value.comments = store.value.comments.map(comment =>
        comment.id === commentId ? updated : comment,
      )
      return true
    }
    catch (error) {
      store.value.commentError = engagementServiceErrorMessage(error)
      return false
    }
    finally {
      store.value.commentMutating = false
    }
  }

  async function deleteComment(commentId: string): Promise<boolean> {
    if (!import.meta.client || store.value.commentMutating || !accessToken.value) {
      return false
    }

    store.value.commentMutating = true
    store.value.commentError = null

    try {
      await service.value.deleteComment(slug.value, commentId, accessToken.value)
      store.value.comments = store.value.comments.filter(
        comment => comment.id !== commentId,
      )
      store.value.commentCount = Math.max(0, store.value.commentCount - 1)
      return true
    }
    catch (error) {
      store.value.commentError = engagementServiceErrorMessage(error)
      return false
    }
    finally {
      store.value.commentMutating = false
    }
  }

  async function applyPendingPostLoginAction(): Promise<void> {
    if (!import.meta.client || store.value.pendingPostLoginHandled) {
      return
    }

    if (!authReady.value || !isAuthenticated.value || !accessToken.value) {
      return
    }

    const action = consumePostLoginAction(window.sessionStorage)
    store.value.pendingPostLoginHandled = true

    if (!action || toEngagementSlug(action.articleId) !== slug.value) {
      return
    }

    if (action.kind === 'clap') {
      await setClapped(true)
      return
    }

    if (action.kind === 'comment') {
      scrollToComments()
      store.value.focusComposer = true
    }
  }

  function clearFocusComposer(): void {
    store.value.focusComposer = false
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
      await applyPendingPostLoginAction()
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
          await applyPendingPostLoginAction()
        }
        else {
          store.value.clapped = false
          store.value.focusComposer = false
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
    comments: computed(() => store.value.comments),
    commentsHasMore: computed(() => store.value.commentsHasMore),
    commentsLoadingMore: computed(() => store.value.commentsLoadingMore),
    commentMutating: computed(() => store.value.commentMutating),
    commentError: computed(() => store.value.commentError),
    focusComposer: computed(() => store.value.focusComposer),
    isConfigured,
    commentMaxLength: COMMENT_MAX_LENGTH,
    refresh,
    toggleClap,
    setClapped,
    scrollToComments,
    loadMoreComments,
    createComment,
    editComment,
    deleteComment,
    requestCommentAuth,
    clearFocusComposer,
  }
}
