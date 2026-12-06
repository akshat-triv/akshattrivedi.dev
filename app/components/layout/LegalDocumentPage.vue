<script setup lang="ts">
import type { LegalDocument, LegalDocumentId } from '~/utils/legalDocuments'
import {
  LEGAL_DOCUMENT_META,
  queryLegalDocument,
} from '~/utils/legalDocuments'

const props = defineProps<{
  documentId: LegalDocumentId
  /**
   * Test seam: inject a fixture document instead of querying Nuxt Content.
   */
  document?: LegalDocument | null
}>()

const meta = computed(() => LEGAL_DOCUMENT_META[props.documentId])

const { data: queriedDocument } = await useAsyncData(
  `legal-document:${props.documentId}`,
  async () => {
    if (props.document !== undefined) {
      return props.document
    }

    return queryLegalDocument(props.documentId) as Promise<LegalDocument | null>
  },
)

const document = computed(() => {
  if (props.document !== undefined) {
    return props.document
  }

  return queriedDocument.value
})

if (!document.value) {
  throw createError({
    statusCode: 404,
    statusMessage: meta.value.unavailableMessage,
    fatal: true,
  })
}

usePageSeo({
  title: document.value.title || meta.value.title,
  description: document.value.description,
  path: document.value.path ?? meta.value.path,
  ogType: 'website',
})
</script>

<template>
  <article
    class="legal-page"
    data-testid="legal-document-page"
  >
    <header class="legal-page__header">
      <h1
        class="legal-page__title"
        data-testid="legal-document-title"
      >
        {{ document?.title ?? meta.title }}
      </h1>
    </header>

    <div
      v-if="document"
      class="legal-page__body"
      data-testid="legal-document-body"
    >
      <ContentRenderer :value="document" />
    </div>
  </article>
</template>

<style scoped lang="scss">
.legal-page {
  max-width: var(--content-width);
  margin-inline: auto;
  padding: var(--space-7) var(--space-4) var(--space-8);
}

.legal-page__header {
  margin-block-end: var(--space-6);
}

.legal-page__title {
  margin: 0;
}

.legal-page__body :deep(> :first-child) {
  margin-block-start: 0;
}

.legal-page__body :deep(h2) {
  font-size: 1.25rem;
  margin-block: var(--space-6) var(--space-3);
}

.legal-page__body :deep(h3) {
  font-size: 1.1rem;
  margin-block: var(--space-5) var(--space-2);
}

.legal-page__body :deep(ul),
.legal-page__body :deep(ol) {
  margin-block: 0 var(--space-4);
  padding-inline-start: 1.25rem;
}

.legal-page__body :deep(li + li) {
  margin-block-start: var(--space-2);
}

.legal-page__body :deep(a) {
  color: var(--color-link);
  text-decoration-thickness: 0.08em;
  text-underline-offset: 0.18em;
}

.legal-page__body :deep(a:hover) {
  color: var(--color-link-hover);
}
</style>
