<script setup lang="ts">
import type { BlogArticleDetail, BlogArticleListItem } from '~/utils/blog'
import { ARTICLE_NOT_FOUND, ensureArticleFound } from '~/utils/blog'
import { queryBlogArticleByPath } from '~/utils/blogQueries'
import { formatArticleDate } from '~/utils/date'
import { buildBlogPostingJsonLd } from '~/utils/jsonLd'
import { toContentPath } from '~/utils/normalizePageUrl'
import { toArticleIsoDate } from '~/utils/rss'
import { resolvePublicAssetSrc } from '~/utils/site'
import { shouldShowArticleSidebarAdShell } from '~/utils/adsMode'
import { getArticleTocLinks, shouldShowToc } from '~/utils/toc'

const props = defineProps<{
  /**
   * Test seam: inject a fixture article (or `null` for the 404 path)
   * instead of querying Nuxt Content.
   */
  article?: BlogArticleDetail | null
  /**
   * Test seam: inject related-article candidates instead of querying Nuxt Content.
   */
  relatedArticles?: BlogArticleListItem[]
}>()

const route = useRoute()
const contentPath = computed(() => toContentPath(route.path))

const { data: article } = await useAsyncData(
  `blog-article:${contentPath.value}`,
  async () => {
    if (props.article !== undefined) {
      return props.article
    }

    return queryBlogArticleByPath(contentPath.value) as Promise<BlogArticleDetail | null>
  },
)

let resolved: BlogArticleDetail
try {
  resolved = ensureArticleFound(article.value)
}
catch {
  throw createError(ARTICLE_NOT_FOUND)
}

const formattedDate = computed(() => formatArticleDate(resolved.date))
const tags = computed(() => resolved.tags?.filter(tag => tag.trim().length > 0) ?? [])
const tocHeadings = computed(() => resolved.body?.toc?.links ?? [])
const showToc = computed(() => shouldShowToc(tocHeadings.value))
const tocLinks = computed(() => getArticleTocLinks(resolved.body?.toc))
const coverSrc = computed(() =>
  resolvePublicAssetSrc(resolved.image.src, useRuntimeConfig().app.baseURL),
)

const articlePath = toContentPath(resolved.path ?? contentPath.value)
const engagementSlug = articlePath
const runtimeConfig = useRuntimeConfig()
const showSidebarAd = computed(() =>
  shouldShowArticleSidebarAdShell({
    mode: runtimeConfig.public.adsMode,
    // Prefer the test-injected article when present (useAsyncData keys on route.path).
    adsEnabled: props.article?.adsEnabled ?? resolved.adsEnabled,
    client: runtimeConfig.public.adsenseClient,
    slot: runtimeConfig.public.adsenseSidebarSlot,
  }),
)

usePageSeo({
  title: resolved.title,
  description: resolved.description,
  path: articlePath,
  ogType: 'article',
  image: resolved.image.src,
  imageAlt: resolved.image.alt,
  articlePublishedTime: toArticleIsoDate(resolved.date),
  articleModifiedTime: resolved.updatedAt
    ? toArticleIsoDate(resolved.updatedAt)
    : undefined,
  articleTags: tags.value.length > 0 ? tags.value : undefined,
})

useHead({
  script: [
    {
      key: 'article-jsonld',
      type: 'application/ld+json',
      innerHTML: JSON.stringify(
        buildBlogPostingJsonLd({
          title: resolved.title,
          description: resolved.description,
          path: articlePath,
          date: resolved.date,
          updatedAt: resolved.updatedAt,
          imageSrc: resolved.image.src,
          imageAlt: resolved.image.alt,
        }),
      ),
    },
  ],
})
</script>

<template>
  <article
    class="article-page"
    data-testid="article-page"
  >
    <AdsArticleSidebarAd
      v-if="showSidebarAd"
      :path="articlePath"
    />

    <p class="article-page__back">
      <NuxtLink
        to="/blog"
        class="article-page__back-link"
      >
        ← Back to blog
      </NuxtLink>
    </p>

    <header class="article-page__header">
      <time
        class="article-page__date"
        data-testid="article-date"
        :datetime="typeof resolved.date === 'string' ? resolved.date : resolved.date.toISOString()"
      >
        {{ formattedDate }}
      </time>

      <h1
        class="article-page__title"
        data-testid="article-title"
      >
        {{ resolved.title }}
      </h1>

      <p
        v-if="resolved.description"
        class="article-page__description"
      >
        {{ resolved.description }}
      </p>

      <ul
        v-if="tags.length > 0"
        class="article-page__tags"
        aria-label="Tags"
        data-testid="article-tags"
      >
        <li
          v-for="tag in tags"
          :key="tag"
          class="article-page__tag"
        >
          {{ tag }}
        </li>
      </ul>
    </header>

    <BlogEngagementBar
      :slug="engagementSlug"
      placement="header"
    />

    <figure
      class="article-page__cover"
      data-testid="article-cover"
    >
      <img
        class="article-page__cover-image"
        :src="coverSrc"
        :alt="resolved.image.alt"
        width="1200"
        height="630"
        decoding="async"
      >
    </figure>

    <div
      v-if="resolved.body"
      class="article-body"
      data-testid="article-body"
    >
      <ContentRenderer :value="resolved" />
    </div>

    <BlogEngagementBar
      :slug="engagementSlug"
      placement="footer"
    />

    <BlogComments :slug="engagementSlug" />

    <BlogRelatedArticles
      :tags="tags"
      :current-path="articlePath"
      :articles="relatedArticles"
    />

    <BlogArticleToc
      v-if="showToc"
      :headings="tocHeadings"
      :links="tocLinks"
    />
  </article>
</template>

<style scoped lang="scss">
.article-page {
  position: relative;
  max-width: var(--content-width);
  margin-inline: auto;
  padding: var(--space-7) var(--space-4) var(--space-8);
  overflow: visible;
}

.article-page__back {
  margin: 0 0 var(--space-5);
}

.article-page__back-link {
  color: var(--color-text-muted);
  text-decoration: none;
  font-size: 0.95rem;
}

.article-page__back-link:hover {
  color: var(--color-link);
}

.article-page__header {
  margin-block-end: var(--space-5);
}

.article-page__cover {
  margin: 0 0 var(--space-6);
}

.article-page__cover-image {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
}

.article-page__date {
  display: block;
  margin-block-end: var(--space-2);
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.article-page__title {
  margin: 0 0 var(--space-3);
}

.article-page__description {
  margin: 0 0 var(--space-4);
  color: var(--color-text-muted);
  font-size: 1.05rem;
}

.article-page__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.article-page__tag {
  padding: 0.15rem 0.55rem;
  color: var(--color-text-muted);
  font-size: 0.85rem;
  letter-spacing: 0.01em;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.article-body {
  min-width: 0;
  margin-block-end: var(--space-5);
}

.article-body :deep(> :first-child) {
  margin-block-start: 0;
}

.article-body :deep(h1) {
  font-size: clamp(1.5rem, 2vw + 1rem, 2rem);
}

.article-body :deep(h2),
.article-body :deep(h3),
.article-body :deep(h4) {
  scroll-margin-block-start: var(--header-offset);
}

.article-body :deep(blockquote) {
  margin-block: 0 var(--space-4);
  margin-inline: 0;
  padding-inline-start: var(--space-4);
  border-inline-start: 3px solid var(--color-accent);
  color: var(--color-text-muted);
}

.article-body :deep(ul),
.article-body :deep(ol) {
  margin-block: 0 var(--space-4);
  padding-inline-start: 1.25rem;
}

.article-body :deep(li + li) {
  margin-block-start: var(--space-2);
}

.article-body :deep(table) {
  display: block;
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
  margin-block: 0 var(--space-4);
}

.article-body :deep(th),
.article-body :deep(td) {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  text-align: start;
}

.article-body :deep(pre) {
  max-width: 100%;
}

.article-body :deep(img) {
  display: block;
  margin-block: 0 var(--space-4);
  border-radius: var(--radius-md);
}

.article-body :deep(.shiki) {
  overflow-x: auto;
}
</style>
