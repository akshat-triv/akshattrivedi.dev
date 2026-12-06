import { defineCollection, defineContentConfig } from '@nuxt/content'
import { z } from 'zod/v4'
import { blogArticleSchema, getBlogCollectionSource } from './app/utils/blog'

const isProduction = process.env.NODE_ENV === 'production'

const pagesSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
})

export default defineContentConfig({
  collections: {
    blog: defineCollection({
      type: 'page',
      source: getBlogCollectionSource(isProduction),
      schema: blogArticleSchema,
    }),
    pages: defineCollection({
      type: 'page',
      source: '{privacy-policy,terms-of-use}.md',
      schema: pagesSchema,
    }),
  },
})
