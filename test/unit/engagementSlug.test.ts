import { describe, expect, it } from 'vitest'
import {
  encodeEngagementSlugParam,
  isValidEngagementSlug,
  toEngagementSlug,
} from '../../app/utils/engagementSlug'

describe('engagementSlug', () => {
  it('stores the article slug only, not the /blog path', () => {
    expect(toEngagementSlug('/blog/my-article/')).toBe('my-article')
    expect(toEngagementSlug('blog/my-article')).toBe('my-article')
    expect(toEngagementSlug('%2Fblog%2Fmy-article')).toBe('my-article')
    expect(toEngagementSlug('my-article')).toBe('my-article')
  })

  it('rejects empty, nested, and traversal-like values', () => {
    expect(isValidEngagementSlug('')).toBe(false)
    expect(isValidEngagementSlug('/')).toBe(false)
    expect(isValidEngagementSlug('/blog/../secret')).toBe(false)
    expect(isValidEngagementSlug('/blog/drafts/notes')).toBe(false)
  })

  it('encodes slug params for Edge Function paths', () => {
    expect(encodeEngagementSlugParam('/blog/my-article')).toBe('my-article')
    expect(encodeEngagementSlugParam('my-article')).toBe('my-article')
  })
})
