import { defineCollection, defineContentConfig } from '@nuxt/content'
import { blogArticleSchema, getBlogCollectionSource } from './app/utils/blog'

const isProduction = process.env.NODE_ENV === 'production'

export default defineContentConfig({
  collections: {
    blog: defineCollection({
      type: 'page',
      source: getBlogCollectionSource(isProduction),
      schema: blogArticleSchema,
    }),
  },
})
