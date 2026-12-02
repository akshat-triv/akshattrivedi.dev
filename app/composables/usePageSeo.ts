import {
  DEFAULT_SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  buildAbsoluteAssetUrl,
  buildCanonicalUrl,
} from '~/utils/site'

export interface PageSeoOptions {
  title: string
  description?: string
  path: string
  ogType?: 'website' | 'article'
  /** When false, `title` is used as-is without appending the site name. */
  titleTemplate?: boolean
  image?: string
  articlePublishedTime?: string
  articleModifiedTime?: string
  articleTags?: string[]
}

/**
 * Applies consistent SEO meta, Open Graph tags, and a production canonical URL.
 */
export function usePageSeo(options: PageSeoOptions) {
  const description = options.description?.trim() || DEFAULT_SITE_DESCRIPTION
  const canonical = buildCanonicalUrl(options.path, SITE_URL)
  const fullTitle = options.titleTemplate === false
    ? options.title
    : options.title.includes(SITE_NAME)
      ? options.title
      : `${options.title} · ${SITE_NAME}`
  const image = options.image?.trim()
    ? buildAbsoluteAssetUrl(options.image.trim(), SITE_URL)
    : undefined

  useSeoMeta({
    title: fullTitle,
    description,
    ogTitle: options.titleTemplate === false ? fullTitle : options.title,
    ogDescription: description,
    ogType: options.ogType ?? 'website',
    ogUrl: canonical,
    ogImage: image,
    twitterCard: image ? 'summary_large_image' : 'summary',
    twitterTitle: options.titleTemplate === false ? fullTitle : options.title,
    twitterDescription: description,
    twitterImage: image,
    articlePublishedTime: options.articlePublishedTime,
    articleModifiedTime: options.articleModifiedTime,
    articleTag: options.articleTags,
  })

  useHead({
    link: [
      { rel: 'canonical', href: canonical },
    ],
  })

  return { canonical, fullTitle, description, image }
}
