import { z } from 'zod/v4'

export const FEATURED_ARTICLES_LIMIT = 3

export const BLOG_DRAFTS_SOURCE_EXCLUDE = 'blog/drafts/**'

export const blogArticleImageSchema = z.object({
  src: z.string(),
  alt: z.string(),
})

export const blogArticleSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  date: z.date(),
  updatedAt: z.date().optional(),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
  image: blogArticleImageSchema.optional(),
})

export type BlogArticleFrontmatter = z.infer<typeof blogArticleSchema>

export interface BlogArticleListItem {
  title: string
  description: string
  date: string | Date
  path?: string
  tags?: string[]
  featured?: boolean
  draft?: boolean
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

function toTimestamp(value: string | Date): number {
  return value instanceof Date ? value.getTime() : Date.parse(value)
}
