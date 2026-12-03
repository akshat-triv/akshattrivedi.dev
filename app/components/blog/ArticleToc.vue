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

const headingIds = computed(() => tocLinks.value.map(link => link.id))
const { activeId } = useActiveHeading(headingIds)

const trackRef = useTemplateRef<HTMLElement>('trackRef')
const itemRefs = ref<Record<string, HTMLLIElement | null>>({})

const pillVisible = ref(false)
const pillOffset = ref(0)
const pillHeight = ref(0)

function setItemRef(id: string, element: unknown) {
  if (element instanceof HTMLLIElement) {
    itemRefs.value[id] = element
    return
  }

  const { [id]: _removed, ...rest } = itemRefs.value
  itemRefs.value = rest
}

function getScrollBehavior(): ScrollBehavior {
  if (import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'instant'
  }

  return 'smooth'
}

function scrollActiveIntoView() {
  const track = trackRef.value
  const active = activeId.value ? itemRefs.value[activeId.value] : null

  if (!track || !active) {
    return
  }

  const trackRect = track.getBoundingClientRect()
  const itemRect = active.getBoundingClientRect()
  const overflowTop = itemRect.top - trackRect.top
  const overflowBottom = itemRect.bottom - trackRect.bottom

  if (overflowTop >= 0 && overflowBottom <= 0) {
    return
  }

  const nextScrollTop = overflowTop < 0
    ? track.scrollTop + overflowTop
    : track.scrollTop + overflowBottom

  track.scrollTo({
    top: nextScrollTop,
    behavior: getScrollBehavior(),
  })
}

function updatePillPosition() {
  const track = trackRef.value
  const active = activeId.value ? itemRefs.value[activeId.value] : null

  if (!track || !active) {
    pillVisible.value = false
    return
  }

  const trackRect = track.getBoundingClientRect()
  const itemRect = active.getBoundingClientRect()
  const link = active.querySelector('.article-toc__link')
  const titleRect = link?.getBoundingClientRect() ?? itemRect
  const itemOffset = itemRect.top - trackRect.top + track.scrollTop

  pillHeight.value = titleRect.height
  pillOffset.value = itemOffset + (itemRect.height - titleRect.height) / 2
  pillVisible.value = true
}

function syncActiveItem() {
  updatePillPosition()
  scrollActiveIntoView()
}

watch(activeId, () => {
  nextTick(syncActiveItem)
})

watch(tocLinks, () => {
  nextTick(syncActiveItem)
})

onMounted(() => {
  nextTick(syncActiveItem)
  window.addEventListener('resize', updatePillPosition)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updatePillPosition)
})

const pillStyle = computed(() => ({
  transform: `translateY(${pillOffset.value}px)`,
  height: pillHeight.value > 0 ? `${pillHeight.value}px` : undefined,
  opacity: pillVisible.value ? '1' : '0',
}))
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
    <div
      ref="trackRef"
      class="article-toc__track"
    >
      <span
        class="article-toc__pill"
        data-testid="article-toc-pill"
        aria-hidden="true"
        :style="pillStyle"
      />
      <ol class="article-toc__list">
        <li
          v-for="link in tocLinks"
          :key="link.id"
          :ref="(element) => setItemRef(link.id, element)"
          class="article-toc__item"
          :class="{ 'is-active': activeId === link.id }"
          :data-depth="link.depth"
          :data-active="activeId === link.id ? 'true' : undefined"
        >
          <a
            class="article-toc__link"
            :href="link.href"
            :aria-current="activeId === link.id ? 'location' : undefined"
          >
            {{ link.text }}
          </a>
        </li>
      </ol>
    </div>
  </nav>
</template>

<style scoped lang="scss">
.article-toc {
  display: none;
}

@media (min-width: 64rem) {
  .article-toc {
    display: block;
    position: fixed;
    inset-block-start: calc(4.5rem + var(--space-5));
    inset-inline-start: calc(50% + (var(--content-width) / 2) + var(--space-7));
    z-index: 10;
    width: min(16rem, calc((100vw - var(--content-width)) / 2 - var(--space-8)));
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
  }
}

.article-toc__title {
  margin: 0 0 var(--space-3);
  font-family: var(--font-display);
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.article-toc__track {
  position: relative;
  max-height: calc(100vh - 14rem);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-inline-start: var(--space-3);
  padding-inline-end: var(--space-2);
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--color-text-muted) 45%, transparent) transparent;

  &::-webkit-scrollbar {
    width: 0.35rem;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 999px;
    background-color: color-mix(in srgb, var(--color-text-muted) 45%, transparent);
  }

  &::-webkit-scrollbar-thumb:hover {
    background-color: color-mix(in srgb, var(--color-text-muted) 70%, transparent);
  }
}

.article-toc__list {
  display: grid;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

.article-toc__pill {
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: 0;
  width: 0.25rem;
  height: calc(0.9rem * 1.4);
  border-radius: var(--raaadius-lg);
  background-color: var(--color-accent);
  pointer-events: none;
  transition:
    transform 220ms var(--motion-ease),
    height 220ms var(--motion-ease),
    opacity var(--motion-duration) var(--motion-ease);
  will-change: transform;
}

.article-toc__item {
  padding-block: 0.15rem;
}

.article-toc__item[data-depth='3'] {
  padding-inline-start: var(--space-3);
}

.article-toc__item[data-depth='4'] {
  padding-inline-start: var(--space-5);
}

.article-toc__link {
  color: var(--color-text-muted);
  text-decoration: none;
  font-size: 0.9rem;
  line-height: 1.4;
  transition: color var(--motion-duration) var(--motion-ease);
}

.article-toc__link:hover {
  color: var(--color-link);
}

.article-toc__item.is-active .article-toc__link {
  color: var(--color-text);
  font-weight: 500;
}

@media (prefers-reduced-motion: reduce) {
  .article-toc__pill {
    transition: none;
  }
}
</style>
