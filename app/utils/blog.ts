import { z } from 'zod/v4'
import type { ContentToc } from './toc'

export const FEATURED_ARTICLES_LIMIT = 3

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

function toTimestamp(value: string | Date): number {
  return value instanceof Date ? value.getTime() : Date.parse(value)
}
