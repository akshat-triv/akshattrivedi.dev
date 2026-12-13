import { describe, expect, it } from 'vitest'
import {
  AUTH_INTENT_STORAGE_KEY,
  AUTH_NEWSLETTER_OPT_IN_KEY,
  AUTH_POST_LOGIN_ACTION_KEY,
  clearNewsletterOptIn,
  consumeAuthReturnIntent,
  consumeNewsletterOptIn,
  consumePostLoginAction,
  createAuthReturnIntent,
  isSafeInternalPath,
  parseAuthReturnIntent,
  resolveAuthCallbackDestination,
  toPostLoginAction,
  writeAuthReturnIntent,
  writeNewsletterOptIn,
  writePostLoginAction,
} from '../../app/utils/authIntent'

function memoryStorage(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial))
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value)
    },
    removeItem: (key: string) => {
      store.delete(key)
    },
    snapshot: () => Object.fromEntries(store.entries()),
  }
}

describe('authIntent', () => {
  it('accepts only safe internal paths', () => {
    expect(isSafeInternalPath('/blog/foo')).toBe(true)
    expect(isSafeInternalPath('/')).toBe(true)
    expect(isSafeInternalPath('https://evil.example/')).toBe(false)
    expect(isSafeInternalPath('//evil.example')).toBe(false)
    expect(isSafeInternalPath('/\\evil')).toBe(false)
    expect(isSafeInternalPath('javascript:alert(1)')).toBe(false)
  })

  it('creates validated intents and rejects incomplete clap/comment intents', () => {
    const signup = createAuthReturnIntent({
      kind: 'signup',
      path: '/blog',
      now: 1_000,
      nonce: 'abcdefgh',
    })
    expect(signup).toEqual({
      kind: 'signup',
      path: '/blog',
      articleId: undefined,
      createdAt: 1_000,
      nonce: 'abcdefgh',
    })

    expect(createAuthReturnIntent({
      kind: 'clap',
      path: '/blog/foo',
    })).toBeNull()

    expect(createAuthReturnIntent({
      kind: 'clap',
      path: 'https://evil.example',
      articleId: 'foo',
    })).toBeNull()
  })

  it('parses, expires, and single-uses stored intents', () => {
    const intent = createAuthReturnIntent({
      kind: 'comment',
      path: '/blog/bar',
      articleId: '/blog/bar',
      now: 10_000,
      nonce: 'nonce-value-1',
    })
    expect(intent).not.toBeNull()

    const storage = memoryStorage()
    expect(writeAuthReturnIntent(storage, intent!)).toBe(true)
    expect(storage.snapshot()[AUTH_INTENT_STORAGE_KEY]).toBeTruthy()

    expect(parseAuthReturnIntent(JSON.stringify(intent), 10_000)).toEqual(intent)
    expect(parseAuthReturnIntent(JSON.stringify(intent), 10_000 + 11 * 60_000)).toBeNull()

    const consumed = consumeAuthReturnIntent(storage, 10_000)
    expect(consumed).toEqual(intent)
    expect(storage.snapshot()[AUTH_INTENT_STORAGE_KEY]).toBeUndefined()
    expect(consumeAuthReturnIntent(storage, 10_000)).toBeNull()
  })

  it('rejects corrupt storage and external destinations', () => {
    expect(parseAuthReturnIntent('{not-json')).toBeNull()
    expect(parseAuthReturnIntent(JSON.stringify({
      kind: 'signup',
      path: 'https://evil.example',
      createdAt: Date.now(),
      nonce: 'abcdefgh',
    }))).toBeNull()

    expect(resolveAuthCallbackDestination(null, '/blog')).toBe('/blog')
    expect(resolveAuthCallbackDestination(null, 'https://evil.example')).toBe('/')
  })

  it('writes a one-shot post-login action for clap and comment intents', () => {
    const intent = createAuthReturnIntent({
      kind: 'clap',
      path: '/blog/foo',
      articleId: '/blog/foo',
      now: 1,
      nonce: 'abcdefghij',
    })!
    const action = toPostLoginAction(intent)
    expect(action).toEqual({
      kind: 'clap',
      articleId: '/blog/foo',
      path: '/blog/foo',
    })

    const storage = memoryStorage()
    writePostLoginAction(storage, action!)
    expect(storage.snapshot()[AUTH_POST_LOGIN_ACTION_KEY]).toBeTruthy()
    expect(consumePostLoginAction(storage)).toEqual(action)
    expect(consumePostLoginAction(storage)).toBeNull()

    expect(toPostLoginAction(createAuthReturnIntent({
      kind: 'signup',
      path: '/',
      now: 1,
      nonce: 'abcdefghij',
    })!)).toBeNull()
  })

  it('persists and single-uses newsletter opt-in across the OAuth redirect', () => {
    const storage = memoryStorage()

    expect(writeNewsletterOptIn(storage, true)).toBe(true)
    expect(storage.snapshot()[AUTH_NEWSLETTER_OPT_IN_KEY]).toBe('1')
    expect(consumeNewsletterOptIn(storage)).toBe(true)
    expect(storage.snapshot()[AUTH_NEWSLETTER_OPT_IN_KEY]).toBeUndefined()
    expect(consumeNewsletterOptIn(storage)).toBe(false)

    expect(writeNewsletterOptIn(storage, true)).toBe(true)
    expect(writeNewsletterOptIn(storage, false)).toBe(true)
    expect(storage.snapshot()[AUTH_NEWSLETTER_OPT_IN_KEY]).toBeUndefined()
    expect(consumeNewsletterOptIn(storage)).toBe(false)

    expect(writeNewsletterOptIn(storage, true)).toBe(true)
    clearNewsletterOptIn(storage)
    expect(consumeNewsletterOptIn(storage)).toBe(false)
  })
})
