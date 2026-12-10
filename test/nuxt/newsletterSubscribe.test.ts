import { describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ContactSection from '../../app/components/home/ContactSection.vue'
import SubscribeControl from '../../app/components/newsletter/SubscribeControl.vue'
import SubscribeForm from '../../app/components/newsletter/SubscribeForm.vue'
import SubscribeModal from '../../app/components/newsletter/SubscribeModal.vue'
import BlogIndexPage from '../../app/pages/blog/index.vue'
import { newsletterCopy } from '../../app/data/newsletter'
import { createMockNewsletterService } from '../../app/services/newsletter/mockNewsletterService'
import { NewsletterServiceError } from '../../app/services/newsletter/newsletterService'

describe('newsletter subscribe UI', () => {
  it('hides Contact and blog subscribe surfaces without an injected service or API base', async () => {
    const contact = await mountSuspended(ContactSection)
    const blog = await mountSuspended(BlogIndexPage, {
      props: { articles: [] },
    })
    const control = await mountSuspended(SubscribeControl)

    expect(contact.find('[data-testid="contact-newsletter"]').exists()).toBe(false)
    expect(blog.find('[data-testid="newsletter-subscribe-control"]').exists()).toBe(false)
    expect(control.find('[data-testid="newsletter-subscribe-control"]').exists()).toBe(false)
  })

  it('renders the Contact newsletter inbox and submits through the mock service', async () => {
    const service = createMockNewsletterService()
    const wrapper = await mountSuspended(ContactSection, {
      props: { newsletterService: service },
    })

    expect(wrapper.get('[data-testid="contact-newsletter"]').text())
      .toContain(newsletterCopy.contactHeading)
    expect(wrapper.text()).toContain(newsletterCopy.contactLede)

    await wrapper.get('[data-testid="newsletter-email-input"]').setValue('reader@example.com')
    await wrapper.get('[data-testid="newsletter-subscribe-form"]').trigger('submit')
    await nextTick()

    expect(wrapper.get('[data-testid="newsletter-subscribe-success"]').text())
      .toBe(newsletterCopy.success)
  })

  it('shows a validation error for an empty email', async () => {
    const wrapper = await mountSuspended(SubscribeForm, {
      props: {
        email: '',
        errorMessage: newsletterCopy.emptyEmail,
      },
    })

    expect(wrapper.get('[data-testid="newsletter-subscribe-error"]').text())
      .toBe(newsletterCopy.emptyEmail)
    expect(wrapper.get('[data-testid="newsletter-email-input"]').attributes('aria-invalid'))
      .toBe('true')
  })

  it('shows server errors from a failing subscribe attempt', async () => {
    const service = createMockNewsletterService({
      subscribeError: new NewsletterServiceError({
        code: 'unavailable',
        message: 'Newsletter is temporarily unavailable.',
      }),
    })
    const wrapper = await mountSuspended(ContactSection, {
      props: { newsletterService: service },
    })

    await wrapper.get('[data-testid="newsletter-email-input"]').setValue('reader@example.com')
    await wrapper.get('[data-testid="newsletter-subscribe-form"]').trigger('submit')
    await nextTick()

    expect(wrapper.get('[data-testid="newsletter-subscribe-error"]').text())
      .toMatch(/unavailable/i)
  })

  it('renders the blog Subscribe control when a service is injected', async () => {
    const service = createMockNewsletterService()
    const wrapper = await mountSuspended(BlogIndexPage, {
      props: {
        articles: [],
        newsletterService: service,
      },
    })

    expect(wrapper.find('[data-testid="newsletter-subscribe-control"]').exists()).toBe(true)
    expect(wrapper.get('[data-testid="newsletter-subscribe-trigger"]').text())
      .toBe(newsletterCopy.blogButton)
    expect(wrapper.find('[data-testid="newsletter-subscribe-combo"]').exists()).toBe(true)
  })

  it('expands the desktop combo into a connected primary Subscribe control', async () => {
    const mediaMatches = vi.fn((_query: string) => true)
    const originalMatchMedia = window.matchMedia
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: mediaMatches(query) ? String(query).includes('min-width: 40rem') : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as typeof window.matchMedia

    try {
      const service = createMockNewsletterService()
      const wrapper = await mountSuspended(SubscribeControl, {
        props: { service },
      })
      await nextTick()

      const trigger = wrapper.get('[data-testid="newsletter-subscribe-trigger"]')
      expect(trigger.text()).toBe(newsletterCopy.blogButton)

      await trigger.trigger('click')
      await nextTick()

      expect(trigger.text()).toBe(newsletterCopy.submitLabel)
      expect(wrapper.get('[data-testid="newsletter-subscribe-combo"]').classes())
        .toContain('newsletter-control__combo--expanded')
      expect(wrapper.get('[data-testid="newsletter-email-input"]').attributes('tabindex'))
        .toBe('0')
    }
    finally {
      window.matchMedia = originalMatchMedia
    }
  })

  it('opens an accessible subscribe modal', async () => {
    const wrapper = await mountSuspended(SubscribeModal, {
      props: {
        open: true,
        email: '',
      },
    })
    await nextTick()

    const dialog = wrapper.get('[data-testid="newsletter-subscribe-modal"]')
    expect((dialog.element as HTMLDialogElement).open).toBe(true)
    expect(wrapper.get('[data-testid="newsletter-modal-title"]').text())
      .toBe(newsletterCopy.blogModalTitle)
    expect(dialog.attributes('aria-labelledby')).toBeTruthy()
    expect(wrapper.find('[data-testid="newsletter-subscribe-form"]').exists()).toBe(true)
  })
})
