<script setup lang="ts">
import { portfolio } from '~/data/portfolio'
import { socialLinks } from '~/data/social'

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
    class="hero"
    aria-labelledby="hero-heading"
  >
    <div class="hero__inner">
      <div
        class="hero__copy"
        :class="entranceClass"
      >
        <p class="hero__location">
          {{ portfolio.location }}
        </p>

        <h1 id="hero-heading">
          {{ portfolio.name }}
        </h1>

        <p class="hero__role">
          {{ portfolio.role }}
        </p>

        <p class="hero__intro">
          {{ portfolio.intro }}
        </p>

        <div class="hero__actions">
          <NuxtLink
            class="hero__cta"
            to="/blog"
          >
            Read the blog
          </NuxtLink>

          <div class="hero__socials">
            <a
              v-for="link in socialLinks"
              :key="link.href"
              class="hero__link"
              :href="link.href"
              target="_blank"
              rel="noopener noreferrer"
            >
              <SocialIcon :name="link.label" />
              <span>{{ link.label }}</span>
            </a>
          </div>
        </div>
      </div>

      <div
        class="hero__visual"
        :class="entranceClass"
      >
        <HomeHeroCodeEditor />
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.hero {
  padding-block: clamp(2.5rem, 7vw, 4.5rem) var(--space-7);
}

.hero__inner {
  display: grid;
  gap: var(--space-6);
  align-items: center;
  max-width: var(--page-width);
  margin-inline: auto;
  padding-inline: var(--space-4);
}

.hero__visual {
  display: none;
  justify-content: end;
}

.hero__location {
  margin: 0 0 var(--space-2);
  color: var(--color-text-muted);
  font-size: 0.85rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.hero h1 {
  margin-block-end: var(--space-2);
}

.hero__role {
  margin: 0 0 var(--space-4);
  color: var(--color-accent);
  font-family: var(--font-display);
  font-size: clamp(1.05rem, 1vw + 0.9rem, 1.25rem);
  font-weight: 600;
}

.hero__intro {
  max-width: 36rem;
  margin-block-end: var(--space-5);
  color: var(--color-text-muted);
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-5) var(--space-4);
}

.hero__socials {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-4);
}

.hero__cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-block-size: 2.75rem;
  padding-inline: var(--space-4);
  border-radius: var(--radius-md);
  background-color: var(--color-accent);
  color: var(--color-bg);
  font-weight: 600;
  text-decoration: none;
  transition:
    background-color var(--motion-duration) var(--motion-ease),
    color var(--motion-duration) var(--motion-ease);
}

.hero__cta:hover {
  background-color: var(--color-link-hover);
  color: var(--color-bg);
}

.hero__link {
  display: inline-flex;
  align-items: center;
  gap: 0.4em;
  color: var(--color-text-muted);
  font-weight: 500;
  text-decoration: none;
}

.hero__link:hover {
  color: var(--color-link);
}

@media (min-width: 56rem) {
  .hero__inner {
    grid-template-columns: minmax(0, 1fr) minmax(22rem, 28rem);
    gap: var(--space-7);
  }

  .hero__visual {
    display: flex;
  }

  .hero__intro {
    max-width: 32rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero__copy,
  .hero__visual {
    animation: none !important;
  }
}
</style>
