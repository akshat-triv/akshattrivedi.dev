<script setup lang="ts">
import type { BlogArticleListItem } from '~/utils/blog'
import { RELATED_ARTICLES_LIMIT, selectRelatedArticles } from '~/utils/blog'
import { queryPublishedBlogArticles } from '~/utils/blogQueries'

const props = withDefaults(defineProps<{
  tags: string[]
  currentPath?: string | null
  /**
   * Test seam: inject candidates instead of querying Nuxt Content.
   */
  articles?: BlogArticleListItem[]
  limit?: number
  title?: string
}>(), {
  currentPath: null,
  articles: undefined,
  limit: RELATED_ARTICLES_LIMIT,
  title: 'Related Articles',
})

const { data: queriedArticles } = await useAsyncData(
  'blog-published-articles',
  () => queryPublishedBlogArticles(),
)

const relatedArticles = computed(() => {
  const candidates = props.articles ?? (queriedArticles.value as BlogArticleListItem[] | null) ?? []

  return selectRelatedArticles(candidates, {
    tags: props.tags,
    currentPath: props.currentPath,
    limit: props.limit,
  })
})
</script>

<template>
  <section
    v-if="relatedArticles.length > 0"
    class="related-articles"
    aria-labelledby="related-articles-heading"
    data-testid="related-articles"
  >
    <h2
      id="related-articles-heading"
      class="related-articles__title"
    >
      {{ title }}
    </h2>

    <ul class="related-articles__list">
      <li
        v-for="article in relatedArticles"
        :key="article.path ?? article.title"
      >
        <BlogArticleCard
          :article="article"
          variant="compact"
        />
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.related-articles {
  margin-block-start: var(--space-8);
  padding-block-start: var(--space-6);
  border-block-start: 1px solid var(--color-border);
}

.related-articles__title {
  margin: 0 0 var(--space-5);
  font-size: clamp(1.25rem, 1vw + 1rem, 1.5rem);
}

.related-articles__list {
  display: grid;
  gap: var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;

  @media (min-width: 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
