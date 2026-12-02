<script setup lang="ts">
import type { BlogArticleListItem } from '~/utils/blog'
import { formatArticleDate } from '~/utils/date'

const props = defineProps<{
  article: BlogArticleListItem
}>()

const href = computed(() => props.article.path ?? '#')
const formattedDate = computed(() => formatArticleDate(props.article.date))
</script>

<template>
  <article class="article-card">
    <time
      class="article-card__date"
      :datetime="typeof article.date === 'string' ? article.date : article.date.toISOString()"
    >
      {{ formattedDate }}
    </time>

    <h3 class="article-card__title">
      <NuxtLink
        class="article-card__link"
        :to="href"
      >
        {{ article.title }}
      </NuxtLink>
    </h3>

    <p class="article-card__description">
      {{ article.description }}
    </p>
  </article>
</template>

<style scoped lang="scss">
.article-card {
  display: grid;
  gap: var(--space-2);
}

.article-card__date {
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.article-card__title {
  margin: 0;
  font-size: 1.15rem;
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
</style>
