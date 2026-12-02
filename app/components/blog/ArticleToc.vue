<script setup lang="ts">
import type { TocHeading, TocLinkItem } from '~/utils/toc'
import { buildTocLinks, shouldShowToc } from '~/utils/toc'

const props = withDefaults(defineProps<{
  headings?: TocHeading[] | null
  links?: TocLinkItem[] | null
  title?: string
  minHeadings?: number
}>(), {
  headings: null,
  links: null,
  title: 'On this page',
  minHeadings: 2,
})

const tocLinks = computed(() => {
  if (props.links !== null && props.links !== undefined) {
    return props.links
  }

  return buildTocLinks(props.headings)
})

const visible = computed(() => {
  if (props.links !== null && props.links !== undefined) {
    return props.links.length >= props.minHeadings
  }

  return shouldShowToc(props.headings, props.minHeadings)
})
</script>

<template>
  <nav
    v-if="visible"
    class="article-toc"
    :aria-label="title"
    data-testid="article-toc"
  >
    <p class="article-toc__title">
      {{ title }}
    </p>
    <ol class="article-toc__list">
      <li
        v-for="link in tocLinks"
        :key="link.id"
        class="article-toc__item"
        :data-depth="link.depth"
      >
        <a
          class="article-toc__link"
          :href="link.href"
        >
          {{ link.text }}
        </a>
      </li>
    </ol>
  </nav>
</template>

<style scoped lang="scss">
.article-toc {
  margin-block: 0 var(--space-6);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
}

.article-toc__title {
  margin: 0 0 var(--space-3);
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--color-text);
}

.article-toc__list {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.article-toc__item[data-depth='3'] {
  padding-inline-start: var(--space-4);
}

.article-toc__item[data-depth='4'] {
  padding-inline-start: var(--space-6);
}

.article-toc__link {
  color: var(--color-text-muted);
  text-decoration: none;
  font-size: 0.95rem;
}

.article-toc__link:hover {
  color: var(--color-link);
}
</style>
