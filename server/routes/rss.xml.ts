import { queryCollection } from '@nuxt/content/nitro'
import { buildRssXml } from '../../app/utils/rss'
import { SITE_NAME, SITE_URL } from '../../app/utils/site'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const siteUrl = typeof config.public.siteUrl === 'string' && config.public.siteUrl
    ? config.public.siteUrl
    : SITE_URL

  const articles = await queryCollection(event, 'blog')
    .where('draft', '=', false)
    .select('title', 'description', 'date', 'path', 'draft')
    .order('date', 'DESC')
    .all()

  const items = articles
    .filter((article): article is typeof article & { path: string } => typeof article.path === 'string')
    .map(article => ({
      title: article.title,
      description: article.description,
      date: article.date,
      path: article.path,
      draft: article.draft,
    }))

  setHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')
  return buildRssXml(items, {
    title: `${SITE_NAME} · Blog`,
    description: 'Articles on full-stack development, Vue, Nuxt, and building maintainable software.',
    siteUrl,
    authorName: SITE_NAME,
  })
})
