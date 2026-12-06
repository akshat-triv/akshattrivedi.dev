<script setup lang="ts">
import type { EngagementService } from '~/services/engagement/engagementService'

const props = defineProps<{
  slug: string
  service?: EngagementService
}>()

const {
  status,
  comments,
  commentCount,
  commentsHasMore,
  commentsLoadingMore,
  commentMutating,
  commentError,
  focusComposer,
  commentMaxLength,
  createComment,
  editComment,
  deleteComment,
  loadMoreComments,
  requestCommentAuth,
  clearFocusComposer,
  refresh,
} = useArticleEngagement({
  slug: () => props.slug,
  service: props.service,
})

const { isAuthenticated, ready: authReady } = useAuth()
const composerRef = useTemplateRef<{ reset: () => void, focus: () => void }>('composerRef')

const showComposer = computed(() => authReady.value && isAuthenticated.value)
const heading = computed(() => {
  const count = commentCount.value
  if (count === 1) {
    return '1 comment'
  }
  return `${count} comments`
})

watch(focusComposer, async (shouldFocus) => {
  if (!shouldFocus || !import.meta.client) {
    return
  }

  await nextTick()
  composerRef.value?.focus()
  clearFocusComposer()
})

async function onCreate(body: string): Promise<void> {
  const ok = await createComment(body)
  if (ok) {
    composerRef.value?.reset()
  }
}

async function onEdit(commentId: string, body: string): Promise<void> {
  await editComment(commentId, body)
}

async function onDelete(commentId: string): Promise<void> {
  await deleteComment(commentId)
}
</script>

<template>
  <section
    id="comments"
    class="blog-comments"
    data-testid="article-comments"
    aria-labelledby="blog-comments-heading"
    tabindex="-1"
  >
    <h2
      id="blog-comments-heading"
      class="blog-comments__heading"
      data-testid="comments-heading"
    >
      {{ status === 'loading' ? 'Comments' : heading }}
    </h2>

    <div
      v-if="showComposer"
      class="blog-comments__composer-wrap"
    >
      <BlogCommentComposer
        ref="composerRef"
        :max-length="commentMaxLength"
        :submitting="commentMutating"
        :autofocus="focusComposer"
        @submit="onCreate"
      />
    </div>
    <button
      v-else-if="authReady"
      type="button"
      class="blog-comments__signin"
      data-testid="comments-signin"
      @click="requestCommentAuth"
    >
      Sign in to join the discussion
    </button>

    <p
      v-if="commentError"
      class="blog-comments__error"
      data-testid="comments-error"
      role="status"
    >
      {{ commentError }}
    </p>

    <p
      v-if="status === 'loading'"
      class="blog-comments__status"
      data-testid="comments-loading"
    >
      Loading comments…
    </p>

    <p
      v-else-if="status === 'error'"
      class="blog-comments__status"
      role="status"
    >
      Comments could not be loaded.
      <button
        type="button"
        class="blog-comments__retry"
        data-testid="comments-retry"
        @click="refresh"
      >
        Retry
      </button>
    </p>

    <p
      v-else-if="comments.length === 0"
      class="blog-comments__empty"
      data-testid="comments-empty"
    >
      No comments yet. Be the first to share a thought.
    </p>

    <ol
      v-else
      class="blog-comments__list"
      data-testid="comments-list"
    >
      <BlogCommentItem
        v-for="comment in comments"
        :key="comment.id"
        :comment="comment"
        :max-length="commentMaxLength"
        :mutating="commentMutating"
        @edit="onEdit"
        @delete="onDelete"
      />
    </ol>

    <button
      v-if="commentsHasMore"
      type="button"
      class="blog-comments__more"
      data-testid="comments-load-more"
      :disabled="commentsLoadingMore"
      @click="loadMoreComments"
    >
      {{ commentsLoadingMore ? 'Loading…' : 'Load more comments' }}
    </button>
  </section>
</template>

<style scoped lang="scss">
.blog-comments {
  scroll-margin-block-start: var(--header-offset);
  margin-block-end: var(--space-6);
  outline: none;
}

.blog-comments__heading {
  margin: 0 0 var(--space-4);
  font-size: 1.25rem;
}

.blog-comments__composer-wrap,
.blog-comments__signin {
  margin-block-end: var(--space-5);
}

.blog-comments__signin {
  display: block;
  width: 100%;
  min-height: 5.5rem;
  padding: var(--space-3);
  color: var(--color-text-muted);
  font: inherit;
  font-size: 0.95rem;
  text-align: start;
  background-color: var(--color-surface);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
}

.blog-comments__signin:hover {
  color: var(--color-text);
  border-color: var(--color-text-muted);
}

.blog-comments__signin:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

.blog-comments__error {
  margin: 0 0 var(--space-3);
  color: var(--color-danger);
  font-size: 0.9rem;
}

.blog-comments__status,
.blog-comments__empty {
  margin: 0 0 var(--space-4);
  color: var(--color-text-muted);
  font-size: 0.95rem;
}

.blog-comments__retry,
.blog-comments__more {
  color: var(--color-link);
  font: inherit;
  font-size: inherit;
  background: none;
  border: none;
  cursor: pointer;
  text-decoration: underline;
}

.blog-comments__more {
  display: inline-flex;
  margin-block-start: var(--space-3);
  padding: 0.35rem 0;
  text-decoration: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding-inline: 0.85rem;
  min-height: 2.25rem;
  align-items: center;
}

.blog-comments__more:hover:not(:disabled) {
  color: var(--color-link-hover);
  border-color: var(--color-text-muted);
}

.blog-comments__more:disabled {
  opacity: 0.6;
  cursor: wait;
}

.blog-comments__retry:focus-visible,
.blog-comments__more:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

.blog-comments__list {
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
