<template>
  <div class="page">
    <div class="page__toolbar">
      <LayoutThemeToggle />
    </div>
    <h1>Akshat Trivedi</h1>
    <p>Portfolio foundation is ready. Homepage sections arrive in later steps.</p>
    <p>
      <NuxtLink to="/blog">
        Blog
      </NuxtLink>
    </p>
  </div>
</template>

<style scoped lang="scss">
.page {
  max-width: var(--content-width);
  margin: var(--space-7) auto;
  padding-inline: var(--space-4);
}

.page__toolbar {
  display: flex;
  justify-content: flex-end;
  margin-block-end: var(--space-5);
}
</style>
