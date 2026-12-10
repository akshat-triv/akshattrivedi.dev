<script setup lang="ts">
import type { NewsletterService } from '~/services/newsletter/newsletterService'
import type { BlogArticleListItem } from '~/utils/blog'
import { selectPublishedArticles, splitLeadAndGridArticles } from '~/utils/blog'
import { queryPublishedBlogArticles } from '~/utils/blogQueries'

const props = defineProps<{
  articles?: BlogArticleListItem[]
  /** Test seam forwarded to the blog Subscribe control. */
  newsletterService?: NewsletterService
}>()

usePageSeo({
  title: 'Blog',
  description: 'Articles on full-stack development, Vue, Nuxt, and building maintainable software.',
  path: '/blog',
  ogType: 'website',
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

const listing = computed(() => splitLeadAndGridArticles(publishedArticles.value))
const leadArticle = computed(() => listing.value.lead)
const gridArticles = computed(() => listing.value.rest)
</script>

<template>
  <div class="blog-index">
    <header class="blog-index__header">
      <div class="blog-index__intro">
        <h1>Blog</h1>
        <p class="blog-index__lede">
          Notes on full-stack development, Vue, Nuxt, and building software that stays maintainable.
        </p>
      </div>
      <NewsletterSubscribeControl :service="newsletterService" />
    </header>

    <div
      v-if="publishedArticles.length > 0"
      data-testid="blog-article-list"
    >
      <section
        v-if="leadArticle"
        class="blog-index__lead"
        aria-label="Latest article"
        data-testid="blog-lead-article"
      >
        <BlogArticleCard
          :article="leadArticle"
          variant="lead"
        />
      </section>

      <ul
        v-if="gridArticles.length > 0"
        class="blog-index__grid"
        aria-label="More articles"
        data-testid="blog-article-grid"
      >
        <li
          v-for="article in gridArticles"
          :key="article.path ?? article.title"
        >
          <BlogArticleCard
            :article="article"
            variant="compact"
          />
        </li>
      </ul>
    </div>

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
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--space-4);
  margin-block-end: var(--space-6);

  @media (min-width: 40rem) {
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-5);
  }
}

.blog-index__intro {
  min-width: 0;
  flex: 1 1 auto;
}

.blog-index__header h1 {
  margin: 0 0 var(--space-2);
}

.blog-index__lede {
  margin: 0;
  max-width: 36rem;
  color: var(--color-text-muted);
}

.blog-index__lead {
  margin-block-end: var(--space-6);
  padding-block-end: var(--space-6);
  border-block-end: 1px solid var(--color-border);
}

.blog-index__grid {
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

.blog-index__empty {
  margin: 0;
  color: var(--color-text-muted);
}
</style>
