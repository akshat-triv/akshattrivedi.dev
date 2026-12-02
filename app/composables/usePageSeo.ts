import {
  DEFAULT_SITE_DESCRIPTION,
  SITE_LOCALE,
  SITE_NAME,
  SITE_URL,
  buildCanonicalUrl,
  resolveOgImage,
} from '~/utils/site'

export interface PageSeoOptions {
  title: string
  description?: string
  path: string
  ogType?: 'website' | 'article'
  /** When false, `title` is used as-is without appending the site name. */
  titleTemplate?: boolean
  image?: string
  imageAlt?: string
  robots?: string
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
  const ogTitle = options.titleTemplate === false ? fullTitle : options.title
  const ogImage = resolveOgImage(options.image, options.imageAlt, SITE_URL)

  useSeoMeta({
    title: fullTitle,
    description,
    robots: options.robots,
    ogTitle,
    ogDescription: description,
    ogType: options.ogType ?? 'website',
    ogUrl: canonical,
    ogSiteName: SITE_NAME,
    ogLocale: SITE_LOCALE,
    ogImage: ogImage.url,
    ogImageAlt: ogImage.alt,
    ogImageWidth: ogImage.width,
    ogImageHeight: ogImage.height,
    ogImageType: ogImage.url.endsWith('.png') ? 'image/png' : undefined,
    twitterCard: 'summary_large_image',
    twitterTitle: ogTitle,
    twitterDescription: description,
    twitterImage: ogImage.url,
    twitterImageAlt: ogImage.alt,
    articlePublishedTime: options.articlePublishedTime,
    articleModifiedTime: options.articleModifiedTime,
    articleTag: options.articleTags,
  })

  useHead({
    link: [
      { rel: 'canonical', href: canonical },
    ],
  })

  return { canonical, fullTitle, description, image: ogImage.url }
}
