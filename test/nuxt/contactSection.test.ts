import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ContactSection from '../../app/components/home/ContactSection.vue'
import { portfolio } from '../../app/data/portfolio'
import { socialLinks } from '../../app/data/social'

describe('HomeContactSection', () => {
  it('renders exactly the three approved profile URLs', async () => {
    const wrapper = await mountSuspended(ContactSection)
    const text = wrapper.text()
    const anchors = wrapper.findAll('[data-testid="contact-links"] a')

    expect(text).toContain(portfolio.contact.heading)
    expect(text).toContain(portfolio.contact.lede)
    expect(anchors).toHaveLength(3)
    expect(anchors).toHaveLength(socialLinks.length)

    for (const link of socialLinks) {
      const anchor = anchors.find(item => item.attributes('href') === link.href)

      expect(anchor).toBeTruthy()
      expect(anchor!.text()).toContain(link.label)
      expect(anchor!.find('svg').exists()).toBe(true)
      expect(anchor!.attributes('target')).toBe('_blank')
      expect(anchor!.attributes('rel')).toBe('noopener noreferrer')
    }

    expect(anchors.map(anchor => anchor.attributes('href'))).toEqual([
      'https://www.linkedin.com/in/akshat-trivedi-18b8301a5',
      'https://akshattriv.medium.com',
      'https://github.com/akshat-triv',
    ])
  })

  it('renders the approved mailto above the profile links', async () => {
    const wrapper = await mountSuspended(ContactSection)
    const emailLink = wrapper.get('[data-testid="contact-email"]')
    const emailEl = emailLink.element
    const linksEl = wrapper.get('[data-testid="contact-links"]').element

    expect(emailLink.attributes('href')).toBe(`mailto:${portfolio.contact.email}`)
    expect(emailLink.text()).toBe(portfolio.contact.email)
    expect(
      Boolean(
        emailEl.compareDocumentPosition(linksEl)
        & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true)
  })

  it('does not render resume download or newsletter CTAs when newsletter is gated off', async () => {
    const wrapper = await mountSuspended(ContactSection)
    const text = wrapper.text()

    expect(text).not.toMatch(/resume/i)
    expect(text).not.toMatch(/subscribe/i)
    expect(wrapper.find('form').exists()).toBe(false)
    expect(wrapper.find('input').exists()).toBe(false)
    expect(wrapper.find('[data-testid="contact-newsletter"]').exists()).toBe(false)
  })
})
