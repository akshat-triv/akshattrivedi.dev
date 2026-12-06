import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const privacyPath = resolve(process.cwd(), 'content/privacy-policy.md')

describe('privacy policy content (auth and engagement)', () => {
  const contents = readFileSync(privacyPath, 'utf8')

  it('documents Google accounts, public profile fields, and non-public email', () => {
    expect(contents).toMatch(/Google accounts, article likes, and comments/i)
    expect(contents).toMatch(/display name/i)
    expect(contents).toMatch(/profile picture/i)
    expect(contents).toMatch(/Email addresses are not shown publicly/i)
    expect(contents).toMatch(/Deleted user/)
  })

  it('documents Supabase session persistence and non-token return intent storage', () => {
    expect(contents).toMatch(/Supabase Auth session/i)
    expect(contents).toMatch(/sessionStorage/)
    expect(contents).toMatch(/does \*\*not\*\* store access tokens/i)
  })

  it('clarifies chess does not require Google sign-in', () => {
    expect(contents).toMatch(/chess does not require Google sign-in/i)
  })

  it('lists processors, retention, deletion contact, and Google access revocation', () => {
    expect(contents).toMatch(/Supabase/)
    expect(contents).toMatch(/Google/)
    expect(contents).toMatch(/account deletion/i)
    expect(contents).toMatch(/akshattriv\.iit@gmail\.com/)
    expect(contents).toMatch(/revoke/i)
  })
})
