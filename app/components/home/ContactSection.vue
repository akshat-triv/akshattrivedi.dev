<script setup lang="ts">
import { newsletterCopy } from '~/data/newsletter'
import { portfolio } from '~/data/portfolio'
import { socialLinks } from '~/data/social'
import type { NewsletterService } from '~/services/newsletter/newsletterService'

const props = defineProps<{
  /** Test seam forwarded to useNewsletter. */
  newsletterService?: NewsletterService
}>()

const { contact } = portfolio

const {
  email,
  submitting,
  errorMessage,
  successMessage,
  isEnabled: newsletterEnabled,
  subscribe,
} = useNewsletter({ service: props.newsletterService })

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
      </header>

      <div
        class="contact__content"
        :class="{ 'contact__content--with-newsletter': newsletterEnabled }"
      >
        <div class="contact__intro">
          <p class="contact__lede">
            {{ contact.lede }}
          </p>

          <p class="contact__email">
            <a
              class="contact__email-link"
              :href="`mailto:${contact.email}`"
              data-testid="contact-email"
            >
              {{ contact.email }}
            </a>
          </p>

          <nav
            class="contact__profiles"
            aria-label="Professional profiles"
          >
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

        <div
          v-if="newsletterEnabled"
          class="contact__newsletter"
          data-testid="contact-newsletter"
        >
          <h3 class="contact__newsletter-heading">
            {{ newsletterCopy.contactHeading }}
          </h3>
          <p class="contact__newsletter-lede">
            {{ newsletterCopy.contactLede }}
          </p>
          <NewsletterSubscribeForm
            :email="email"
            :submitting="submitting"
            :error-message="errorMessage"
            :success-message="successMessage"
            :show-label="false"
            layout="inline"
            @update:email="email = $event"
            @submit="subscribe()"
          />
        </div>
      </div>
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
  margin-block-end: var(--space-3);
}

.contact__header h2 {
  margin: 0;
}

.contact__content {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.contact__content--with-newsletter {
  @media (min-width: 48rem) {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-6) var(--space-7);
  }
}

.contact__intro {
  min-width: 0;
  flex: 1 1 auto;
  max-width: 36rem;
}

.contact__lede {
  margin: 0 0 var(--space-4);
  color: var(--color-text-muted);
  line-height: 1.6;
}

.contact__email {
  margin: 0 0 var(--space-5);
}

.contact__email-link {
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  text-decoration: none;
  word-break: break-word;
}

.contact__email-link:hover {
  text-decoration: underline;
}

.contact__profiles {
  min-width: 0;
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

.contact__newsletter {
  min-width: 0;
  max-width: 36rem;
  padding-block-start: var(--space-5);
  border-block-start: 1px solid var(--color-border);

  @media (min-width: 48rem) {
    flex: 0 1 36rem;
    width: min(100%, 36rem);
    max-width: 36rem;
    margin-inline-start: auto;
    padding-block-start: 0;
    border-block-start: none;
  }
}

.contact__newsletter-heading {
  margin: 0 0 var(--space-2);
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.contact__newsletter-lede {
  margin: 0 0 var(--space-4);
  color: var(--color-text-muted);
  line-height: 1.55;
}

@media (prefers-reduced-motion: reduce) {
  .contact__inner {
    animation: none !important;
  }
}
</style>
