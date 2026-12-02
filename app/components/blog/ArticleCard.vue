<script setup lang="ts">
import type { BlogArticleListItem } from '~/utils/blog'
import { formatArticleDate } from '~/utils/date'
import { resolvePublicAssetSrc } from '~/utils/site'

const props = withDefaults(defineProps<{
  article: BlogArticleListItem
  /**
   * `lead` — moderated featured row on the blog index.
   * `compact` — denser cards in multi-column grids.
   * `default` — standard listing card.
   */
  variant?: 'default' | 'compact' | 'lead'
}>(), {
  variant: 'default',
})

const href = computed(() => props.article.path ?? '#')
const formattedDate = computed(() => formatArticleDate(props.article.date))
const tags = computed(() => props.article.tags?.filter(tag => tag.trim().length > 0) ?? [])
const cover = computed(() => props.article.image)
const coverSrc = computed(() =>
  resolvePublicAssetSrc(cover.value.src, useRuntimeConfig().app.baseURL),
)
const titleTag = computed(() => (props.variant === 'lead' ? 'h2' : 'h3'))
</script>

<template>
  <article
    class="article-card"
    :class="`article-card--${variant}`"
  >
    <NuxtLink
      class="article-card__cover-link"
      :to="href"
      tabindex="-1"
      aria-hidden="true"
    >
      <img
        class="article-card__cover"
        :src="coverSrc"
        :alt="cover.alt"
        width="1200"
        height="630"
        loading="lazy"
        decoding="async"
      >
    </NuxtLink>

    <div class="article-card__body">
      <time
        class="article-card__date"
        :datetime="typeof article.date === 'string' ? article.date : article.date.toISOString()"
      >
        {{ formattedDate }}
      </time>

      <component
        :is="titleTag"
        class="article-card__title"
      >
        <NuxtLink
          class="article-card__link"
          :to="href"
        >
          {{ article.title }}
        </NuxtLink>
      </component>

      <p class="article-card__description">
        {{ article.description }}
      </p>

      <ul
        v-if="tags.length > 0"
        class="article-card__tags"
        aria-label="Tags"
      >
        <li
          v-for="tag in tags"
          :key="tag"
          class="article-card__tag"
        >
          {{ tag }}
        </li>
      </ul>
    </div>
  </article>
</template>

<style scoped lang="scss">
.article-card {
  display: grid;
  gap: var(--space-4);
}

.article-card__cover-link {
  display: block;
  overflow: hidden;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  aspect-ratio: 16 / 9;
}

.article-card__cover {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.article-card__body {
  display: grid;
  gap: var(--space-2);
  min-width: 0;
}

.article-card__date {
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.article-card__title {
  margin: 0;
  font-size: 1.15rem;
}

.article-card--compact .article-card__title {
  font-size: 1.05rem;
}

.article-card--lead .article-card__title {
  font-size: clamp(1.25rem, 1.2vw + 1rem, 1.55rem);
}

.article-card__link {
  color: var(--color-text);
  text-decoration: none;
}

.article-card__link:hover {
  color: var(--color-link);
}

.article-card__description {
  margin: 0;
  color: var(--color-text-muted);
  max-width: 40rem;
}

.article-card--compact .article-card__description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: var(--space-1) 0 0;
  padding: 0;
  list-style: none;
}

.article-card__tag {
  color: var(--color-text-muted);
  font-size: 0.85rem;
  letter-spacing: 0.01em;
}

.article-card__tag:not(:last-child)::after {
  content: '·';
  margin-inline-start: var(--space-2);
  color: var(--color-border);
}

.article-card--lead {
  gap: var(--space-4);

  @media (min-width: 48rem) {
    grid-template-columns: minmax(14rem, 18rem) minmax(0, 1fr);
    align-items: center;
    gap: var(--space-5);
  }
}

.article-card--lead .article-card__cover-link {
  aspect-ratio: 16 / 10;
  max-block-size: 12.5rem;
}

@media (min-width: 48rem) {
  .article-card--lead .article-card__cover-link {
    max-block-size: none;
    aspect-ratio: 4 / 3;
  }
}
</style>
