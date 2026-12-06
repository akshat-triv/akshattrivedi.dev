/**
 * Canonical engagement key for `"article-title-slug"` and Edge Function `:slug`.
 * Stores the article slug only (e.g. `my-article`), not the `/blog/...` path.
 * Accepts a full path or bare slug from callers and normalizes either form.
 */
export function toEngagementSlug(pathOrSlug: string): string {
  const trimmed = pathOrSlug.trim()
  if (!trimmed) {
    return ''
  }

  let decoded: string
  try {
    decoded = decodeURIComponent(trimmed)
  }
  catch {
    decoded = trimmed
  }

  let value = decoded.trim().replace(/^\/+|\/+$/g, '')
  if (!value) {
    return ''
  }

  // Strip the blog collection prefix when a full site path is passed.
  if (value.toLowerCase().startsWith('blog/')) {
    value = value.slice('blog/'.length).replace(/^\/+|\/+$/g, '')
  }

  return value
}

export function isValidEngagementSlug(slug: string): boolean {
  const normalized = toEngagementSlug(slug)
  if (!normalized || normalized.length > 512) {
    return false
  }

  if (normalized.includes('..') || normalized.includes('/') || normalized.includes('\\')) {
    return false
  }

  for (let i = 0; i < normalized.length; i += 1) {
    const code = normalized.charCodeAt(i)
    if (code <= 0x1f || code === 0x7f) {
      return false
    }
  }

  return true
}

/** Path segment for Edge Function URLs. */
export function encodeEngagementSlugParam(slug: string): string {
  return encodeURIComponent(toEngagementSlug(slug))
}
