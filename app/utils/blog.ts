import { z } from 'zod/v4'
import { toContentPath } from './normalizePageUrl'
import type { ContentToc } from './toc'

export const FEATURED_ARTICLES_LIMIT = 3
export const RELATED_ARTICLES_LIMIT = 3

export const BLOG_DRAFTS_SOURCE_EXCLUDE = 'blog/drafts/**'

export const blogArticleImageSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1),
})

export const blogArticleSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  date: z.date(),
  updatedAt: z.date().optional(),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
  /** When false, the article left-rail ad is suppressed. Defaults to enabled. */
  adsEnabled: z.boolean().default(true),
  image: blogArticleImageSchema,
})

export type BlogArticleFrontmatter = z.infer<typeof blogArticleSchema>
export type BlogArticleImage = z.infer<typeof blogArticleImageSchema>

export interface BlogArticleListItem {
  title: string
  description: string
  date: string | Date
  image: BlogArticleImage
  path?: string
  tags?: string[]
  featured?: boolean
  draft?: boolean
  adsEnabled?: boolean
}

export interface BlogArticleDetail extends BlogArticleListItem {
  body?: {
    toc?: ContentToc
    [key: string]: unknown
  } | null
  updatedAt?: string | Date
}

export const ARTICLE_NOT_FOUND = {
  statusCode: 404 as const,
  statusMessage: 'Article not found',
}

/**
 * Ensures a queried article exists before rendering the detail page.
 * Missing and unpublished (null query) articles take the 404 path.
 */
export function ensureArticleFound<T>(article: T | null | undefined): T {
  if (article == null) {
    throw Object.assign(new Error(ARTICLE_NOT_FOUND.statusMessage), {
      ...ARTICLE_NOT_FOUND,
    })
  }

  return article
}

export function getBlogCollectionSource(isProduction: boolean) {
  return {
    include: 'blog/**/*.md',
    prefix: '/blog',
    exclude: isProduction ? [BLOG_DRAFTS_SOURCE_EXCLUDE] : [],
  }
}

export function isPublishedArticle(article: Pick<BlogArticleListItem, 'draft'>): boolean {
  return article.draft !== true
}

export function sortArticlesByDateDesc<T extends Pick<BlogArticleListItem, 'date'>>(articles: T[]): T[] {
  return [...articles].sort((a, b) => toTimestamp(b.date) - toTimestamp(a.date))
}

export function filterPublishedArticles<T extends Pick<BlogArticleListItem, 'draft'>>(articles: T[]): T[] {
  return articles.filter(isPublishedArticle)
}

export function selectPublishedArticles<T extends Pick<BlogArticleListItem, 'draft' | 'date'>>(
  articles: T[],
): T[] {
  return sortArticlesByDateDesc(filterPublishedArticles(articles))
}

export function selectFeaturedArticles<T extends Pick<BlogArticleListItem, 'draft' | 'featured' | 'date'>>(
  articles: T[],
  limit: number = FEATURED_ARTICLES_LIMIT,
): T[] {
  return selectPublishedArticles(articles)
    .filter(article => article.featured === true)
    .slice(0, limit)
}

/**
 * Ranks published articles by shared tags with the current article.
 * Excludes the current path, then sorts by overlap count and newest date.
 */
export function selectRelatedArticles<T extends Pick<BlogArticleListItem, 'draft' | 'date' | 'tags' | 'path'>>(
  articles: T[],
  options: {
    tags: string[]
    currentPath?: string | null
    limit?: number
  },
): T[] {
  const tagSet = new Set(
    options.tags
      .map(normalizeTag)
      .filter(tag => tag.length > 0),
  )

  if (tagSet.size === 0) {
    return []
  }

  const limit = options.limit ?? RELATED_ARTICLES_LIMIT
  const currentPath = options.currentPath ?? null

  return filterPublishedArticles(articles)
    .filter(article => !isSameContentPath(article.path, currentPath))
    .map(article => ({
      article,
      score: countSharedTags(tagSet, article.tags),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score
      }

      return toTimestamp(b.article.date) - toTimestamp(a.article.date)
    })
    .slice(0, limit)
    .map(({ article }) => article)
}

/**
 * Splits a newest-first published list into a single lead article and the remaining grid items.
 */
export function splitLeadAndGridArticles<T>(articles: T[]): {
  lead: T | null
  rest: T[]
} {
  if (articles.length === 0) {
    return { lead: null, rest: [] }
  }

  const [lead, ...rest] = articles
  return { lead: lead ?? null, rest }
}

function isSameContentPath(articlePath: string | undefined, currentPath: string | null): boolean {
  if (!articlePath || !currentPath) {
    return false
  }

  return toContentPath(articlePath) === toContentPath(currentPath)
}

function toTimestamp(value: string | Date): number {
  return value instanceof Date ? value.getTime() : Date.parse(value)
}

function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase()
}

function countSharedTags(tagSet: Set<string>, tags: string[] | undefined): number {
  if (!tags || tags.length === 0) {
    return 0
  }

  let score = 0

  for (const tag of tags) {
    const normalized = normalizeTag(tag)
    if (normalized.length > 0 && tagSet.has(normalized)) {
      score += 1
    }
  }

  return score
}
