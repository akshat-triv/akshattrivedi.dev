<script setup lang="ts">
import { portfolio } from '~/data/portfolio'
import { socialLinks } from '~/data/social'

const { contact } = portfolio

const { prefersReducedMotion } = useReducedMotion()

const entranceClass = computed(() => {
  if (prefersReducedMotion.value) {
    return undefined
  }

  return 'animate__animated animate__fadeInUp'
})
</script>

<template>
  <section
    class="contact"
    aria-labelledby="contact-heading"
  >
    <div
      class="contact__inner"
      :class="entranceClass"
    >
      <header class="contact__header">
        <h2 id="contact-heading">
          {{ contact.heading }}
        </h2>
        <p class="contact__lede">
          {{ contact.lede }}
        </p>
      </header>

      <nav aria-label="Professional profiles">
        <ul
          class="contact__links"
          data-testid="contact-links"
        >
          <li
            v-for="link in socialLinks"
            :key="link.href"
          >
            <a
              :href="link.href"
              class="contact__link"
              target="_blank"
              rel="noopener noreferrer"
              :data-testid="`contact-link-${link.label.toLowerCase()}`"
            >
              <SocialIcon :name="link.label" />
              <span>{{ link.label }}</span>
            </a>
          </li>
        </ul>
      </nav>
    </div>
  </section>
</template>

<style scoped lang="scss">
.contact {
  padding-block: var(--space-6) var(--space-8);
  border-block-start: 1px solid var(--color-border);
}

.contact__inner {
  max-width: var(--page-width);
  margin-inline: auto;
  padding-inline: var(--space-4);
}

.contact__header {
  margin-block-end: var(--space-5);
}

.contact__header h2 {
  margin: 0 0 var(--space-2);
}

.contact__lede {
  margin: 0;
  max-width: 36rem;
  color: var(--color-text-muted);
}

.contact__links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3) var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
}

.contact__link {
  display: inline-flex;
  align-items: center;
  gap: 0.4em;
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  text-decoration: none;
}

.contact__link:hover {
  text-decoration: underline;
}

@media (prefers-reduced-motion: reduce) {
  .contact__inner {
    animation: none !important;
  }
}
</style>
