<script setup lang="ts">
import { portfolio } from '~/data/portfolio'

const { about } = portfolio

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
    class="about"
    aria-labelledby="about-heading"
  >
    <div
      class="about__inner"
      :class="entranceClass"
    >
      <header class="about__header">
        <h2 id="about-heading">
          {{ about.heading }}
        </h2>
        <p class="about__lede">
          Full-stack capabilities, areas of interest, and how I approach engineering.
        </p>
      </header>

      <div class="about__copy">
        <p
          v-for="(paragraph, index) in about.paragraphs"
          :key="index"
        >
          {{ paragraph }}
        </p>
        <p class="about__approach">
          {{ about.approach }}
        </p>
      </div>

      <div class="about__expertise">
        <h3 class="about__expertise-heading">
          Expertise
        </h3>
        <ul class="about__clusters">
          <li
            v-for="cluster in about.expertise"
            :key="cluster.title"
            class="about__cluster"
          >
            <h4 class="about__cluster-title">
              {{ cluster.title }}
            </h4>
            <ul class="about__skills">
              <li
                v-for="item in cluster.items"
                :key="item"
              >
                {{ item }}
              </li>
            </ul>
          </li>
        </ul>
      </div>

      <p
        class="about__education"
        data-testid="about-education"
      >
        <span class="about__education-label">Education</span>
        {{ about.education.credential }} in {{ about.education.field }},
        {{ about.education.institution }}
        <span class="about__education-years">({{ about.education.years }})</span>
      </p>
    </div>
  </section>
</template>

<style scoped lang="scss">
.about {
  padding-block: var(--space-6) var(--space-7);
  border-block-start: 1px solid var(--color-border);
}

.about__inner {
  max-width: var(--page-width);
  margin-inline: auto;
  padding-inline: var(--space-4);
}

.about__header {
  margin-block-end: var(--space-5);
}

.about__header h2 {
  margin: 0 0 var(--space-2);
}

.about__lede {
  margin: 0;
  max-width: 36rem;
  color: var(--color-text-muted);
}

.about__copy {
  max-width: var(--content-width);
  margin-block-end: var(--space-6);
}

.about__copy p:last-child {
  margin-block-end: 0;
}

.about__approach {
  color: var(--color-text-muted);
}

.about__expertise-heading {
  margin: 0 0 var(--space-4);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.about__clusters {
  display: grid;
  gap: var(--space-5);
  margin: 0 0 var(--space-6);
  padding: 0;
  list-style: none;
}

.about__cluster-title {
  margin: 0 0 var(--space-2);
  font-size: 1.15rem;
}

.about__skills {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.about__skills li {
  color: var(--color-text-muted);
  font-size: 0.95rem;
}

.about__skills li:not(:last-child)::after {
  content: '·';
  margin-inline-start: var(--space-3);
  color: var(--color-border);
}

.about__education {
  margin: 0;
  max-width: var(--content-width);
  padding-block-start: var(--space-5);
  border-block-start: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 0.95rem;
}

.about__education-label {
  display: block;
  margin-block-end: var(--space-1);
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.about__education-years {
  white-space: nowrap;
}

@media (min-width: 48rem) {
  .about__clusters {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-6);
  }
}

@media (prefers-reduced-motion: reduce) {
  .about__inner {
    animation: none !important;
  }
}
</style>
