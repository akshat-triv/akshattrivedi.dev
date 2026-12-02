import { defineCollection, defineContentConfig } from '@nuxt/content'

// Temporary placeholder collection until Step 4 introduces the typed blog schema.
export default defineContentConfig({
  collections: {
    content: defineCollection({
      type: 'page',
      source: {
        include: '**/*.md',
        exclude: ['blog/**'],
      },
    }),
  },
})
