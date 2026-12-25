import { queryCollection } from '@nuxt/content/nitro'
import { toContentPath } from '../../app/utils/normalizePageUrl'
import { buildSitemapXml, type SitemapUrlEntry } from '../../app/utils/sitemap'
import { SITE_URL, STATIC_PUBLIC_PATHS, buildCanonicalUrl } from '../../app/utils/site'

function toLastmod(value: string | Date | undefined | null): string | undefined {
  if (value == null) {
    return undefined
  }

  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return undefined
  }

  return date.toISOString()
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const siteUrl = typeof config.public.siteUrl === 'string' && config.public.siteUrl
    ? config.public.siteUrl
    : SITE_URL

  const articles = await queryCollection(event, 'blog')
    .where('draft', '=', false)
    .select('path', 'date', 'updatedAt')
    .order('date', 'DESC')
    .all()

  const seen = new Set<string>()
  const entries: SitemapUrlEntry[] = []

  for (const path of STATIC_PUBLIC_PATHS) {
    const normalized = toContentPath(path)
    if (seen.has(normalized)) {
      continue
    }
    seen.add(normalized)
    entries.push({
      loc: buildCanonicalUrl(normalized, siteUrl),
    })
  }

  for (const article of articles) {
    if (typeof article.path !== 'string' || !article.path) {
      continue
    }

    const normalized = toContentPath(article.path)
    if (seen.has(normalized)) {
      continue
    }
    seen.add(normalized)
    entries.push({
      loc: buildCanonicalUrl(normalized, siteUrl),
      lastmod: toLastmod(article.updatedAt ?? article.date),
    })
  }

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return buildSitemapXml(entries)
})
