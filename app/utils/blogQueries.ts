import { FEATURED_ARTICLES_LIMIT } from './blog'
import { toContentPath } from './normalizePageUrl'

/**
 * Content query helpers for the typed `blog` collection.
 * Always filters `draft: false` so drafts stay out of listings even in development.
 * Production builds also exclude `content/blog/drafts/**` at the collection source.
 */
export function queryPublishedBlogArticles() {
  return queryCollection('blog')
    .where('draft', '=', false)
    .order('date', 'DESC')
    .all()
}

export function queryFeaturedBlogArticles(limit: number = FEATURED_ARTICLES_LIMIT) {
  return queryCollection('blog')
    .where('draft', '=', false)
    .where('featured', '=', true)
    .order('date', 'DESC')
    .limit(limit)
    .all()
}

export function queryBlogArticleByPath(path: string) {
  return queryCollection('blog')
    .path(toContentPath(path))
    .where('draft', '=', false)
    .first()
}
