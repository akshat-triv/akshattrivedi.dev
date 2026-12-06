<script setup lang="ts">
import type { PublicComment } from '~/types/engagement'
import { formatCommentDate } from '~/utils/date'
import { getUserInitials } from '~/utils/userDisplay'

const props = defineProps<{
  comment: PublicComment
  maxLength: number
  mutating?: boolean
}>()

const emit = defineEmits<{
  edit: [commentId: string, body: string]
  delete: [commentId: string]
}>()

const editing = ref(false)
const confirmingDelete = ref(false)
const avatarFailed = ref(false)

const displayName = computed(() => props.comment.author.displayName || 'Deleted user')
const initials = computed(() => getUserInitials(displayName.value))
const formattedDate = computed(() => formatCommentDate(props.comment.createdAt))
const editedLabel = computed(() =>
  props.comment.updatedAt ? ' · edited' : '',
)

watch(() => props.comment.author.avatarUrl, () => {
  avatarFailed.value = false
})

function startEdit(): void {
  confirmingDelete.value = false
  editing.value = true
}

function cancelEdit(): void {
  editing.value = false
}

function onSave(body: string): void {
  emit('edit', props.comment.id, body)
  editing.value = false
}

function requestDelete(): void {
  editing.value = false
  confirmingDelete.value = true
}

function cancelDelete(): void {
  confirmingDelete.value = false
}

function confirmDelete(): void {
  emit('delete', props.comment.id)
  confirmingDelete.value = false
}
</script>

<template>
  <li
    class="comment-item"
    data-testid="comment-item"
  >
    <div
      class="comment-item__avatar"
      aria-hidden="true"
    >
      <img
        v-if="comment.author.avatarUrl && !avatarFailed"
        class="comment-item__avatar-image"
        :src="comment.author.avatarUrl"
        alt=""
        width="36"
        height="36"
        decoding="async"
        referrerpolicy="no-referrer"
        @error="avatarFailed = true"
      >
      <span
        v-else
        class="comment-item__avatar-initials"
      >{{ initials }}</span>
    </div>

    <div class="comment-item__body">
      <header class="comment-item__meta">
        <p
          class="comment-item__author"
          data-testid="comment-author"
        >
          {{ displayName }}
        </p>
        <p class="comment-item__date">
          <time :datetime="comment.createdAt">{{ formattedDate }}</time>{{ editedLabel }}
        </p>
      </header>

      <BlogCommentComposer
        v-if="editing"
        :max-length="maxLength"
        :initial-body="comment.body"
        :submitting="mutating"
        submit-label="Save"
        autofocus
        @submit="onSave"
        @cancel="cancelEdit"
      />

      <template v-else>
        <p
          class="comment-item__text"
          data-testid="comment-body"
        >
          {{ comment.body }}
        </p>

        <div
          v-if="comment.isMine"
          class="comment-item__actions"
        >
          <template v-if="confirmingDelete">
            <p
              class="comment-item__confirm"
              role="status"
            >
              Delete this comment?
            </p>
            <button
              type="button"
              class="comment-item__action comment-item__action--danger"
              data-testid="comment-delete-confirm"
              :disabled="mutating"
              @click="confirmDelete"
            >
              Delete
            </button>
            <button
              type="button"
              class="comment-item__action"
              data-testid="comment-delete-cancel"
              :disabled="mutating"
              @click="cancelDelete"
            >
              Cancel
            </button>
          </template>
          <template v-else>
            <button
              type="button"
              class="comment-item__action"
              data-testid="comment-edit"
              :disabled="mutating"
              @click="startEdit"
            >
              Edit
            </button>
            <button
              type="button"
              class="comment-item__action"
              data-testid="comment-delete"
              :disabled="mutating"
              @click="requestDelete"
            >
              Delete
            </button>
          </template>
        </div>
      </template>
    </div>
  </li>
</template>

<style scoped lang="scss">
.comment-item {
  display: flex;
  gap: var(--space-3);
  padding-block: var(--space-4);
  border-block-start: 1px solid var(--color-border);
}

.comment-item:first-child {
  border-block-start: none;
  padding-block-start: 0;
}

.comment-item__avatar {
  flex-shrink: 0;
  width: 2.25rem;
  height: 2.25rem;
  overflow: hidden;
  border-radius: 999px;
  border: 1px solid var(--color-border);
  background-color: var(--color-accent-muted);
}

.comment-item__avatar-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.comment-item__avatar-initials {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  color: var(--color-accent);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.comment-item__body {
  min-width: 0;
  flex: 1;
}

.comment-item__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.35rem 0.75rem;
  margin-block-end: var(--space-2);
}

.comment-item__author {
  margin: 0;
  font-weight: 600;
  font-size: 0.95rem;
}

.comment-item__date {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.85rem;
}

.comment-item__text {
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.55;
}

.comment-item__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin-block-start: var(--space-2);
}

.comment-item__confirm {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.88rem;
}

.comment-item__action {
  padding: 0;
  color: var(--color-link);
  font: inherit;
  font-size: 0.88rem;
  background: none;
  border: none;
  cursor: pointer;
}

.comment-item__action:hover:not(:disabled) {
  color: var(--color-link-hover);
}

.comment-item__action--danger {
  color: var(--color-danger);
}

.comment-item__action:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.comment-item__action:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}
</style>
