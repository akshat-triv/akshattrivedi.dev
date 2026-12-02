<script setup lang="ts">
import type { BlogArticleListItem } from '~/utils/blog'
import { FEATURED_ARTICLES_LIMIT, selectFeaturedArticles } from '~/utils/blog'
import { queryFeaturedBlogArticles } from '~/utils/blogQueries'

const props = withDefaults(defineProps<{
  articles?: BlogArticleListItem[]
  limit?: number
}>(), {
  articles: undefined,
  limit: FEATURED_ARTICLES_LIMIT,
})

const { prefersReducedMotion } = useReducedMotion()

const entranceClass = computed(() => {
  if (prefersReducedMotion.value) {
    return undefined
  }

  return 'animate__animated animate__fadeInUp'
})

const { data: queriedArticles } = await useAsyncData(
  'home-featured-articles',
  () => queryFeaturedBlogArticles(props.limit),
)

const featuredArticles = computed(() => {
  if (props.articles !== undefined) {
    return selectFeaturedArticles(props.articles, props.limit)
  }

  return (queriedArticles.value ?? []) as BlogArticleListItem[]
})
</script>

<template>
  <section
    class="highlighted"
    aria-labelledby="highlighted-articles-heading"
  >
    <div
      class="highlighted__inner"
      :class="entranceClass"
    >
      <header class="highlighted__header">
        <h2 id="highlighted-articles-heading">
          Highlighted Articles
        </h2>

        <NuxtLink
          class="highlighted__view-all"
          to="/blog"
        >
          View all
        </NuxtLink>
      </header>

      <ul
        v-if="featuredArticles.length > 0"
        class="highlighted__list"
      >
        <li
          v-for="article in featuredArticles"
          :key="article.path ?? article.title"
        >
          <BlogArticleCard
            :article="article"
            variant="compact"
          />
        </li>
      </ul>

      <p
        v-else
        class="highlighted__empty"
        data-testid="highlighted-articles-empty"
      >
        No featured articles yet.
        <NuxtLink to="/blog">
          Browse the blog
        </NuxtLink>
        for the full list.
      </p>
    </div>
  </section>
</template>

<style scoped lang="scss">
.highlighted {
  padding-block: var(--space-6) var(--space-7);
  border-block-start: 1px solid var(--color-border);
}

.highlighted__inner {
  max-width: var(--page-width);
  margin-inline: auto;
  padding-inline: var(--space-4);
}

.highlighted__header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3) var(--space-5);
  margin-block-end: var(--space-5);
}

.highlighted__header h2 {
  margin: 0;
}

.highlighted__view-all {
  font-weight: 600;
  text-decoration: none;
}

.highlighted__view-all:hover {
  text-decoration: underline;
}

.highlighted__list {
  display: grid;
  gap: var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;

  @media (min-width: 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: 64rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.highlighted__empty {
  margin: 0;
  color: var(--color-text-muted);
}

@media (prefers-reduced-motion: reduce) {
  .highlighted__inner {
    animation: none !important;
  }
}
</style>
