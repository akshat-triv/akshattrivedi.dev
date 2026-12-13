import type { Provider, Session, User } from '@supabase/supabase-js'
import {
  createHttpNewsletterService,
  normalizeNewsletterApiBaseUrl,
} from '~/services/newsletter/httpNewsletterService'
import {
  isValidNewsletterEmail,
  normalizeNewsletterEmail,
} from '~/services/newsletter/newsletterService'
import {
  type AuthIntentKind,
  type AuthReturnIntent,
  clearAuthReturnIntent,
  clearNewsletterOptIn,
  consumeAuthReturnIntent,
  consumeNewsletterOptIn,
  createAuthReturnIntent,
  resolveAuthCallbackDestination,
  toPostLoginAction,
  writeAuthReturnIntent,
  writeNewsletterOptIn,
  writePostLoginAction,
} from '~/utils/authIntent'
import {
  getEnabledAuthProviders,
  isEnabledAuthProvider,
} from '~/utils/authProviders'
import { APP_BASE_URL, normalizeSitePath } from '~/utils/site'
import { resolvePublishableAnonKey, resolveSupabasePublicConfig } from '~/utils/supabaseConfig'
import { getUserEmail } from '~/utils/userDisplay'

export interface AuthIntentOptions {
  kind: AuthIntentKind
  path?: string
  articleId?: string
}

export interface BeginSignInOptions {
  provider?: Provider | string
  intent?: AuthIntentOptions
  /** When true, subscribe the Google account email after a successful OAuth callback. */
  subscribeNewsletter?: boolean
}

export interface AuthModalContext {
  kind: AuthIntentKind
  path?: string
  articleId?: string
}

export interface AuthCallbackResult {
  ok: boolean
  path: string
  intent: AuthReturnIntent | null
  message: string | null
}

function withBasePath(path: string, baseURL: string): string {
  const normalizedPath = normalizeSitePath(path)
  const base = baseURL.replace(/\/+$/, '')

  if (!base || base === '/') {
    return normalizedPath
  }

  if (normalizedPath === '/') {
    return base
  }

  return `${base}${normalizedPath}`
}

function buildOAuthRedirectTo(baseURL: string): string {
  if (!import.meta.client) {
    return withBasePath('/auth/callback', baseURL)
  }

  const origin = window.location.origin
  return `${origin}${withBasePath('/auth/callback', baseURL)}`
}

export function useAuth() {
  const nuxtApp = useNuxtApp()
  const runtimeConfig = useRuntimeConfig()
  const route = useRoute()

  const user = useState<User | null>('auth-user', () => null)
  const session = useState<Session | null>('auth-session', () => null)
  const ready = useState<boolean>('auth-ready', () => false)
  const authError = useState<string | null>('auth-error', () => null)
  const signingIn = useState<boolean>('auth-signing-in', () => false)
  const authModalOpen = useState<boolean>('auth-modal-open', () => false)
  const authModalContext = useState<AuthModalContext>('auth-modal-context', () => ({
    kind: 'signup',
  }))

  const supabaseConfig = computed(() =>
    resolveSupabasePublicConfig(runtimeConfig.public),
  )
  const isConfigured = computed(() => supabaseConfig.value.configured)
  const isAuthenticated = computed(() => Boolean(user.value && session.value))
  const providers = computed(() => getEnabledAuthProviders())

  const client = computed(() => nuxtApp.$supabase ?? null)

  const clearError = () => {
    authError.value = null
  }

  const setError = (message: string | null) => {
    authError.value = message
  }

  const closeAuthModal = () => {
    authModalOpen.value = false
  }

  /**
   * Opens the shared auth modal for anonymous visitors. No-ops when already signed in.
   * Does not start OAuth by itself — the modal's provider button calls `beginSignIn`.
   */
  const requestAuth = (options: AuthIntentOptions): boolean => {
    if (isAuthenticated.value) {
      return false
    }

    clearError()
    authModalContext.value = {
      kind: options.kind,
      path: options.path,
      articleId: options.articleId,
    }
    authModalOpen.value = true
    return true
  }

  const beginSignIn = async (options: BeginSignInOptions = {}): Promise<boolean> => {
    clearError()

    if (!import.meta.client) {
      return false
    }

    if (signingIn.value) {
      return false
    }

    const providerId = options.provider ?? 'google'
    if (!isEnabledAuthProvider(providerId)) {
      setError('That sign-in provider is not available.')
      return false
    }

    const supabase = client.value
    if (!supabase || !isConfigured.value) {
      setError('Sign-in is not configured yet.')
      return false
    }

    const context = options.intent ?? authModalContext.value
    const intent = createAuthReturnIntent({
      kind: context.kind ?? 'signup',
      path: context.path ?? route.fullPath.split('#')[0] ?? '/',
      articleId: context.articleId,
    })

    if (!intent) {
      setError('Could not start sign-in from this page.')
      return false
    }

    writeAuthReturnIntent(window.sessionStorage, intent)
    writeNewsletterOptIn(window.sessionStorage, options.subscribeNewsletter === true)
    signingIn.value = true

    try {
      const redirectTo = buildOAuthRedirectTo(runtimeConfig.app.baseURL || APP_BASE_URL)
      const { error } = await supabase.auth.signInWithOAuth({
        provider: providerId,
        options: {
          redirectTo,
          skipBrowserRedirect: false,
        },
      })

      if (error) {
        clearAuthReturnIntent(window.sessionStorage)
        clearNewsletterOptIn(window.sessionStorage)
        setError(error.message)
        return false
      }

      closeAuthModal()
      return true
    }
    catch (error: unknown) {
      clearAuthReturnIntent(window.sessionStorage)
      clearNewsletterOptIn(window.sessionStorage)
      setError(error instanceof Error ? error.message : 'Sign-in failed.')
      return false
    }
    finally {
      signingIn.value = false
    }
  }

  const signOut = async (): Promise<boolean> => {
    clearError()

    const supabase = client.value
    if (!supabase) {
      user.value = null
      session.value = null
      return true
    }

    const { error } = await supabase.auth.signOut()
    if (error) {
      setError(error.message)
      return false
    }

    user.value = null
    session.value = null
    return true
  }

  /**
   * Completes the PKCE callback exactly once via `exchangeCodeForSession`.
   * Do not also enable `detectSessionInUrl` on the client.
   */
  const completeOAuthCallback = async (): Promise<AuthCallbackResult> => {
    clearError()

    const fallback: AuthCallbackResult = {
      ok: false,
      path: '/',
      intent: null,
      message: 'Sign-in could not be completed.',
    }

    if (!import.meta.client) {
      return fallback
    }

    const intent = consumeAuthReturnIntent(window.sessionStorage)
    const newsletterOptIn = consumeNewsletterOptIn(window.sessionStorage)
    const destination = resolveAuthCallbackDestination(intent)

    const queryError = typeof route.query.error === 'string'
      ? route.query.error
      : typeof route.query.error_description === 'string'
        ? route.query.error_description
        : null

    if (queryError) {
      const message = queryError === 'access_denied'
        ? 'Sign-in was cancelled.'
        : queryError
      setError(message)
      return {
        ok: false,
        path: destination,
        intent,
        message,
      }
    }

    const code = typeof route.query.code === 'string' ? route.query.code : null
    if (!code) {
      const message = 'Missing sign-in code. You can close this page and try again.'
      setError(message)
      return {
        ok: false,
        path: destination,
        intent,
        message,
      }
    }

    const supabase = client.value
    if (!supabase) {
      const message = 'Sign-in is not configured yet.'
      setError(message)
      return {
        ok: false,
        path: destination,
        intent,
        message,
      }
    }

    try {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      if (error) {
        setError(error.message)
        return {
          ok: false,
          path: destination,
          intent,
          message: error.message,
        }
      }

      session.value = data.session
      user.value = data.session?.user ?? data.user ?? null
      ready.value = true

      if (intent) {
        const action = toPostLoginAction(intent)
        if (action) {
          writePostLoginAction(window.sessionStorage, action)
        }
      }

      if (newsletterOptIn) {
        await subscribeAuthenticatedUserToNewsletter(user.value)
      }

      return {
        ok: true,
        path: destination,
        intent,
        message: null,
      }
    }
    catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sign-in failed.'
      setError(message)
      return {
        ok: false,
        path: destination,
        intent,
        message,
      }
    }
  }

  async function subscribeAuthenticatedUserToNewsletter(
    authenticatedUser: User | null,
  ): Promise<void> {
    const email = getUserEmail(authenticatedUser)
    if (!email || !isValidNewsletterEmail(email)) {
      return
    }

    const baseUrl = normalizeNewsletterApiBaseUrl(
      runtimeConfig.public.newsletterApiBaseUrl,
    )
    if (!baseUrl) {
      return
    }

    try {
      const service = createHttpNewsletterService({
        baseUrl,
        anonKey: resolvePublishableAnonKey(runtimeConfig.public) || undefined,
      })
      await service.subscribe(normalizeNewsletterEmail(email))
    }
    catch {
      // Sign-in succeeded; newsletter failure must not block the callback redirect.
    }
  }

  return {
    user: readonly(user),
    session: readonly(session),
    ready: readonly(ready),
    authError: readonly(authError),
    signingIn: readonly(signingIn),
    authModalOpen,
    authModalContext: readonly(authModalContext),
    isConfigured,
    isAuthenticated,
    providers,
    clearError,
    requestAuth,
    closeAuthModal,
    beginSignIn,
    signOut,
    completeOAuthCallback,
  }
}
