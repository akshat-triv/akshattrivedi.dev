import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const privacyPath = resolve(process.cwd(), 'content/privacy-policy.md')
const termsPath = resolve(process.cwd(), 'content/terms-of-use.md')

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
    expect(contents).toMatch(/newsletter opt-in flag/i)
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

describe('privacy policy and terms content (newsletter)', () => {
  const privacy = readFileSync(privacyPath, 'utf8')
  const terms = readFileSync(termsPath, 'utf8')

  it('documents voluntary newsletter email collection, Supabase storage, and Resend delivery', () => {
    expect(privacy).toMatch(/## 7\. Newsletter subscriptions/)
    expect(privacy).toMatch(/voluntarily submit your email address/i)
    expect(privacy).toMatch(/No account or Google sign-in is required/i)
    expect(privacy).toMatch(/Google sign-in dialog may also show a newsletter checkbox/i)
    expect(privacy).toMatch(/Google account email/i)
    expect(privacy).toMatch(/Supabase Postgres/i)
    expect(privacy).toMatch(/Resend/)
    expect(privacy).toMatch(/newsletter@mail\.akshattrivedi\.dev/)
    expect(privacy).toMatch(/do \*\*not\*\* sell or rent newsletter email addresses/i)
  })

  it('documents unsubscribe without login and soft-delete retention', () => {
    expect(privacy).toMatch(/\/newsletter\/unsubscribe/)
    expect(privacy).toMatch(/deactivates your subscription without requiring you to sign in/i)
    expect(privacy).toMatch(/soft delete/i)
    expect(privacy).toMatch(/Active newsletter subscriptions are retained while you remain subscribed/i)
  })

  it('covers newsletter acceptable use in the Terms of Use', () => {
    expect(terms).toMatch(/## 5\. Newsletter/)
    expect(terms).toMatch(/email address you control/i)
    expect(terms).toMatch(/Unsubscribe/i)
    expect(terms).toMatch(/Subscribe email addresses you do not control/i)
    expect(terms).toMatch(/Privacy Policy/)
  })
})

describe('privacy policy content (advertising / AdSense)', () => {
  const privacy = readFileSync(privacyPath, 'utf8')

  it('documents Google AdSense placement, consent, and official privacy links', () => {
    expect(privacy).toMatch(/<h2 id="advertising">8\. Advertising \(Google AdSense\)<\/h2>/)
    expect(privacy).toMatch(/Google AdSense/)
    expect(privacy).toMatch(/left sidebar of selected individual article pages/i)
    expect(privacy).toMatch(/not\*\* shown on the homepage/i)
    expect(privacy).toMatch(/Privacy & messaging/i)
    expect(privacy).toMatch(/Transparency and Consent Framework/i)
    expect(privacy).toMatch(/Reading articles does \*\*not\*\* require consent to advertising/i)
    expect(privacy).toMatch(/Privacy choices/i)
    expect(privacy).toMatch(/policies\.google\.com\/technologies\/ads/)
    expect(privacy).toMatch(/do not intentionally send your email address/i)
  })

  it('updates cookies, legal bases, and sharing for advertising', () => {
    expect(privacy).toMatch(/section 8/)
    expect(privacy).toMatch(/## 10\. Legal bases for processing/)
    expect(privacy).toMatch(/personalised advertising where required/i)
    expect(privacy).toMatch(/## 11\. Sharing and international processing/)
    expect(privacy).toMatch(/participating advertising partners/i)
    expect(privacy).not.toMatch(/I do not sell or rent visitor information, or share it for targeted advertising\./)
  })
})
