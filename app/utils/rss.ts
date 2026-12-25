import { isPublishedArticle, selectPublishedArticles, type BlogArticleListItem } from './blog'
import { SITE_NAME, SITE_URL, buildAbsoluteAssetUrl, buildCanonicalUrl } from './site'

export interface RssArticleItem {
  title: string
  description: string
  date: string | Date
  path: string
  draft?: boolean
}

export interface RssFeedOptions {
  title?: string
  description?: string
  siteUrl?: string
  feedPath?: string
  language?: string
  authorName?: string
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll('\'', '&apos;')
}

function toRfc822Date(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value)
  return date.toUTCString()
}

function toIsoDate(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value)
  return date.toISOString()
}

/**
 * Selects only published articles for the RSS feed (drafts excluded),
 * sorted by date descending.
 */
export function selectRssArticles<T extends Pick<BlogArticleListItem, 'draft' | 'date'>>(
  articles: T[],
): T[] {
  return selectPublishedArticles(articles)
}

export function buildRssXml(
  articles: RssArticleItem[],
  options: RssFeedOptions = {},
): string {
  const siteUrl = options.siteUrl ?? SITE_URL
  const feedPath = options.feedPath ?? '/rss.xml'
  const title = options.title ?? `${SITE_NAME} · Blog`
  const description = options.description
    ?? 'Articles on full-stack development, Vue, Nuxt, and building maintainable software.'
  const language = options.language ?? 'en'
  const authorName = options.authorName ?? SITE_NAME
  const feedUrl = buildAbsoluteAssetUrl(feedPath, siteUrl)

  const published = articles.filter(article => isPublishedArticle(article) && Boolean(article.path))
  const sorted = selectPublishedArticles(published)
  const latest = sorted[0]
  const lastBuildDate = latest ? toRfc822Date(latest.date) : toRfc822Date(new Date())

  const items = sorted.map((article) => {
    const link = buildCanonicalUrl(article.path, siteUrl)
    const pubDate = toRfc822Date(article.date)

    return [
      '    <item>',
      `      <title>${escapeXml(article.title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <description>${escapeXml(article.description)}</description>`,
      `      <pubDate>${pubDate}</pubDate>`,
      `      <dc:creator>${escapeXml(authorName)}</dc:creator>`,
      '    </item>',
    ].join('\n')
  }).join('\n')

  const channelLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '  <channel>',
    `    <title>${escapeXml(title)}</title>`,
    `    <link>${escapeXml(buildCanonicalUrl('/', siteUrl))}</link>`,
    `    <description>${escapeXml(description)}</description>`,
    `    <language>${escapeXml(language)}</language>`,
    `    <lastBuildDate>${lastBuildDate}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
  ]

  if (items) {
    channelLines.push(items)
  }

  channelLines.push('  </channel>', '</rss>', '')

  return channelLines.join('\n')
}

/** Convenience for callers that already hold ISO timestamps in metadata. */
export function toArticleIsoDate(value: string | Date): string {
  return toIsoDate(value)
}
