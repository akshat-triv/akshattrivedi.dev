import { portfolio } from '../data/portfolio'
import { toArticleIsoDate } from './rss'
import {
  SITE_URL,
  buildCanonicalUrl,
  resolveOgImage,
} from './site'

export interface BlogPostingJsonLdInput {
  title: string
  description: string
  path: string
  date: string | Date
  updatedAt?: string | Date
  imageSrc?: string
  imageAlt?: string
  origin?: string
  authorName?: string
}

export interface BlogPostingJsonLd {
  '@context': 'https://schema.org'
  '@type': 'BlogPosting'
  'headline': string
  'description': string
  'datePublished': string
  'dateModified'?: string
  'image': string
  'url': string
  'mainEntityOfPage': {
    '@type': 'WebPage'
    '@id': string
  }
  'author': {
    '@type': 'Person'
    'name': string
  }
}

/**
 * Builds BlogPosting JSON-LD for an article page.
 * Uses the same shareable-image fallback as Open Graph (SVG → default OG image).
 */
export function buildBlogPostingJsonLd(input: BlogPostingJsonLdInput): BlogPostingJsonLd {
  const origin = input.origin ?? SITE_URL
  const canonical = buildCanonicalUrl(input.path, origin)
  const image = resolveOgImage(input.imageSrc, input.imageAlt, origin)

  const jsonLd: BlogPostingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    'headline': input.title,
    'description': input.description,
    'datePublished': toArticleIsoDate(input.date),
    'image': image.url,
    'url': canonical,
    'mainEntityOfPage': {
      '@type': 'WebPage',
      '@id': canonical,
    },
    'author': {
      '@type': 'Person',
      'name': input.authorName?.trim() || portfolio.name,
    },
  }

  if (input.updatedAt) {
    jsonLd.dateModified = toArticleIsoDate(input.updatedAt)
  }

  return jsonLd
}
