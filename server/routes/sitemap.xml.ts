import { queryCollection } from '@nuxt/content/nitro'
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

  const entries: SitemapUrlEntry[] = STATIC_PUBLIC_PATHS.map(path => ({
    loc: buildCanonicalUrl(path, siteUrl),
  }))

  for (const article of articles) {
    if (typeof article.path !== 'string' || !article.path) {
      continue
    }

    entries.push({
      loc: buildCanonicalUrl(article.path, siteUrl),
      lastmod: toLastmod(article.updatedAt ?? article.date),
    })
  }

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return buildSitemapXml(entries)
})
