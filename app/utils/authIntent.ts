export const AUTH_INTENT_STORAGE_KEY = 'auth:return-intent'
export const AUTH_POST_LOGIN_ACTION_KEY = 'auth:post-login-action'
export const AUTH_NEWSLETTER_OPT_IN_KEY = 'auth:newsletter-opt-in'

export const AUTH_INTENT_KINDS = ['signup', 'clap', 'comment'] as const
export type AuthIntentKind = (typeof AUTH_INTENT_KINDS)[number]

export interface AuthReturnIntent {
  kind: AuthIntentKind
  /** Internal site path only (e.g. `/blog/foo`). */
  path: string
  /** Article slug or path used by clap/comment intents. */
  articleId?: string
  createdAt: number
  nonce: string
}

export interface AuthPostLoginAction {
  kind: 'clap' | 'comment'
  articleId: string
  path: string
}

export const AUTH_INTENT_TTL_MS = 10 * 60 * 1000

export function isAuthIntentKind(value: unknown): value is AuthIntentKind {
  return typeof value === 'string'
    && (AUTH_INTENT_KINDS as readonly string[]).includes(value)
}

/**
 * Accepts only same-origin relative paths. Rejects protocols, protocol-relative
 * URLs, backslashes, and empty values.
 */
export function isSafeInternalPath(path: unknown): path is string {
  if (typeof path !== 'string') {
    return false
  }

  const trimmed = path.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return false
  }

  if (trimmed.includes('\\') || trimmed.includes('://')) {
    return false
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return false
  }

  return true
}

export function createAuthReturnIntent(input: {
  kind: AuthIntentKind
  path: string
  articleId?: string
  now?: number
  nonce?: string
}): AuthReturnIntent | null {
  if (!isAuthIntentKind(input.kind) || !isSafeInternalPath(input.path)) {
    return null
  }

  const articleId = typeof input.articleId === 'string'
    ? input.articleId.trim()
    : ''

  if ((input.kind === 'clap' || input.kind === 'comment') && !articleId) {
    return null
  }

  return {
    kind: input.kind,
    path: input.path.trim(),
    articleId: articleId || undefined,
    createdAt: input.now ?? Date.now(),
    nonce: input.nonce ?? createNonce(),
  }
}

export function parseAuthReturnIntent(
  raw: string | null | undefined,
  now: number = Date.now(),
  ttlMs: number = AUTH_INTENT_TTL_MS,
): AuthReturnIntent | null {
  if (!raw) {
    return null
  }

  try {
    const parsed = JSON.parse(raw) as Partial<AuthReturnIntent>
    if (!isAuthIntentKind(parsed.kind) || !isSafeInternalPath(parsed.path)) {
      return null
    }

    if (typeof parsed.createdAt !== 'number' || !Number.isFinite(parsed.createdAt)) {
      return null
    }

    if (now - parsed.createdAt > ttlMs || parsed.createdAt > now + 60_000) {
      return null
    }

    if (typeof parsed.nonce !== 'string' || parsed.nonce.length < 8) {
      return null
    }

    const articleId = typeof parsed.articleId === 'string'
      ? parsed.articleId.trim()
      : ''

    if ((parsed.kind === 'clap' || parsed.kind === 'comment') && !articleId) {
      return null
    }

    return {
      kind: parsed.kind,
      path: parsed.path.trim(),
      articleId: articleId || undefined,
      createdAt: parsed.createdAt,
      nonce: parsed.nonce,
    }
  }
  catch {
    return null
  }
}

export function writeAuthReturnIntent(
  storage: Pick<Storage, 'setItem' | 'removeItem'> | null | undefined,
  intent: AuthReturnIntent,
): boolean {
  if (!storage) {
    return false
  }

  try {
    storage.setItem(AUTH_INTENT_STORAGE_KEY, JSON.stringify(intent))
    return true
  }
  catch {
    return false
  }
}

/** Read and remove the return intent (single-use). */
export function consumeAuthReturnIntent(
  storage: Pick<Storage, 'getItem' | 'removeItem'> | null | undefined,
  now: number = Date.now(),
): AuthReturnIntent | null {
  if (!storage) {
    return null
  }

  try {
    const raw = storage.getItem(AUTH_INTENT_STORAGE_KEY)
    storage.removeItem(AUTH_INTENT_STORAGE_KEY)
    return parseAuthReturnIntent(raw, now)
  }
  catch {
    try {
      storage.removeItem(AUTH_INTENT_STORAGE_KEY)
    }
    catch {
      // ignore
    }
    return null
  }
}

export function clearAuthReturnIntent(
  storage: Pick<Storage, 'removeItem'> | null | undefined,
): void {
  if (!storage) {
    return
  }

  try {
    storage.removeItem(AUTH_INTENT_STORAGE_KEY)
  }
  catch {
    // ignore
  }
}

/**
 * Persists newsletter opt-in across the OAuth redirect. Writes only when opted in;
 * otherwise clears any previous flag.
 */
export function writeNewsletterOptIn(
  storage: Pick<Storage, 'setItem' | 'removeItem'> | null | undefined,
  optIn: boolean,
): boolean {
  if (!storage) {
    return false
  }

  try {
    if (optIn) {
      storage.setItem(AUTH_NEWSLETTER_OPT_IN_KEY, '1')
    }
    else {
      storage.removeItem(AUTH_NEWSLETTER_OPT_IN_KEY)
    }
    return true
  }
  catch {
    return false
  }
}

/** Read and remove the newsletter opt-in flag (single-use). */
export function consumeNewsletterOptIn(
  storage: Pick<Storage, 'getItem' | 'removeItem'> | null | undefined,
): boolean {
  if (!storage) {
    return false
  }

  try {
    const raw = storage.getItem(AUTH_NEWSLETTER_OPT_IN_KEY)
    storage.removeItem(AUTH_NEWSLETTER_OPT_IN_KEY)
    return raw === '1'
  }
  catch {
    try {
      storage.removeItem(AUTH_NEWSLETTER_OPT_IN_KEY)
    }
    catch {
      // ignore
    }
    return false
  }
}

export function clearNewsletterOptIn(
  storage: Pick<Storage, 'removeItem'> | null | undefined,
): void {
  if (!storage) {
    return
  }

  try {
    storage.removeItem(AUTH_NEWSLETTER_OPT_IN_KEY)
  }
  catch {
    // ignore
  }
}

export function toPostLoginAction(intent: AuthReturnIntent): AuthPostLoginAction | null {
  if (intent.kind !== 'clap' && intent.kind !== 'comment') {
    return null
  }

  if (!intent.articleId) {
    return null
  }

  return {
    kind: intent.kind,
    articleId: intent.articleId,
    path: intent.path,
  }
}

export function writePostLoginAction(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  action: AuthPostLoginAction,
): boolean {
  if (!storage) {
    return false
  }

  try {
    storage.setItem(AUTH_POST_LOGIN_ACTION_KEY, JSON.stringify(action))
    return true
  }
  catch {
    return false
  }
}

/** Read and remove the post-login action (single-use; used by later engagement phases). */
export function consumePostLoginAction(
  storage: Pick<Storage, 'getItem' | 'removeItem'> | null | undefined,
): AuthPostLoginAction | null {
  if (!storage) {
    return null
  }

  try {
    const raw = storage.getItem(AUTH_POST_LOGIN_ACTION_KEY)
    storage.removeItem(AUTH_POST_LOGIN_ACTION_KEY)
    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw) as Partial<AuthPostLoginAction>
    if (parsed.kind !== 'clap' && parsed.kind !== 'comment') {
      return null
    }

    if (typeof parsed.articleId !== 'string' || !parsed.articleId.trim()) {
      return null
    }

    if (!isSafeInternalPath(parsed.path)) {
      return null
    }

    return {
      kind: parsed.kind,
      articleId: parsed.articleId.trim(),
      path: parsed.path.trim(),
    }
  }
  catch {
    try {
      storage.removeItem(AUTH_POST_LOGIN_ACTION_KEY)
    }
    catch {
      // ignore
    }
    return null
  }
}

export function resolveAuthCallbackDestination(
  intent: AuthReturnIntent | null,
  fallbackPath: string = '/',
): string {
  if (intent && isSafeInternalPath(intent.path)) {
    return intent.path
  }

  return isSafeInternalPath(fallbackPath) ? fallbackPath : '/'
}

function createNonce(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '')
  }

  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
}
