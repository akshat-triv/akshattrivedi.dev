<script setup lang="ts">
import type { BlogArticleListItem } from '~/utils/blog'
import { selectPublishedArticles } from '~/utils/blog'
import { queryPublishedBlogArticles } from '~/utils/blogQueries'
import { portfolio } from '~/data/portfolio'

const props = defineProps<{
  articles?: BlogArticleListItem[]
}>()

useSeoMeta({
  title: `Blog · ${portfolio.name}`,
  description: 'Articles on full-stack development, Vue, Nuxt, and building maintainable software.',
  ogTitle: `Blog · ${portfolio.name}`,
  ogDescription: 'Articles on full-stack development, Vue, Nuxt, and building maintainable software.',
})
const { data: queriedArticles } = await useAsyncData(
  'blog-published-articles',
  () => queryPublishedBlogArticles(),
)

const publishedArticles = computed(() => {
  if (props.articles !== undefined) {
    return selectPublishedArticles(props.articles)
  }

  return (queriedArticles.value ?? []) as BlogArticleListItem[]
})
</script>

<template>
  <div class="blog-index">
    <header class="blog-index__header">
      <h1>Blog</h1>
      <p class="blog-index__lede">
        Notes on full-stack development, Vue, Nuxt, and building software that stays maintainable.
      </p>
    </header>

    <ul
      v-if="publishedArticles.length > 0"
      class="blog-index__list"
      data-testid="blog-article-list"
    >
      <li
        v-for="article in publishedArticles"
        :key="article.path ?? article.title"
      >
        <BlogArticleCard :article="article" />
      </li>
    </ul>

    <p
      v-else
      class="blog-index__empty"
      data-testid="blog-empty"
    >
      No articles published yet. Check back soon.
    </p>
  </div>
</template>

<style scoped lang="scss">
.blog-index {
  max-width: var(--page-width);
  margin-inline: auto;
  padding: var(--space-7) var(--space-4) var(--space-8);
}

.blog-index__header {
  margin-block-end: var(--space-6);
}

.blog-index__header h1 {
  margin: 0 0 var(--space-2);
}

.blog-index__lede {
  margin: 0;
  max-width: 36rem;
  color: var(--color-text-muted);
}

.blog-index__list {
  display: grid;
  gap: var(--space-6);
  margin: 0;
  padding: 0;
  list-style: none;
}

.blog-index__empty {
  margin: 0;
  color: var(--color-text-muted);
}
</style>
