import { buildRobotsTxt } from '../../app/utils/sitemap'
import { SITE_URL } from '../../app/utils/site'

export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  const siteUrl = typeof config.public.siteUrl === 'string' && config.public.siteUrl
    ? config.public.siteUrl
    : SITE_URL

  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return buildRobotsTxt(siteUrl)
})
