<script setup lang="ts">
const { activeId, isOpen: isLegalOpen, close: closeLegalDocument } = useLegalDocument()

function onLegalOpenUpdate(isOpen: boolean) {
  if (!isOpen) {
    closeLegalDocument()
  }
}
</script>

<template>
  <div class="layout">
    <a
      href="#main-content"
      class="layout__skip"
    >
      Skip to content
    </a>

    <LayoutSiteHeader />

    <main
      id="main-content"
      class="layout__main"
      tabindex="-1"
    >
      <slot />
    </main>

    <LayoutSiteFooter />

    <AuthModal />
    <LayoutLegalDocumentModal
      :open="isLegalOpen"
      :document-id="activeId"
      @update:open="onLegalOpenUpdate"
    />
  </div>
</template>

<style scoped lang="scss">
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.layout__skip {
  position: absolute;
  inset-block-start: var(--space-3);
  inset-inline-start: var(--space-3);
  z-index: 40;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text);
  font-weight: 600;
  text-decoration: none;
  transform: translateY(-200%);
}

.layout__skip:focus {
  transform: translateY(0);
}

.layout__main {
  flex: 1 0 auto;
  width: 100%;
  outline: none;
}
</style>
