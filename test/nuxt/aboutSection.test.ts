import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { portfolio } from '../../app/data/portfolio'
import AboutSection from '../../app/components/home/AboutSection.vue'

describe('HomeAboutSection', () => {
  it('renders about copy, expertise clusters, and education from portfolio data', async () => {
    const wrapper = await mountSuspended(AboutSection)
    const text = wrapper.text()

    expect(text).toContain(portfolio.about.heading)
    expect(text).toContain(portfolio.about.paragraphs[0])
    expect(text).toContain(portfolio.about.approach)

    for (const cluster of portfolio.about.expertise) {
      expect(text).toContain(cluster.title)
      for (const item of cluster.items) {
        expect(text).toContain(item)
      }
    }

    const education = wrapper.get('[data-testid="about-education"]')
    expect(education.text()).toContain(portfolio.about.education.institution)
    expect(education.text()).toContain(portfolio.about.education.field)
    expect(education.text()).toContain(portfolio.about.education.years)
  })

  it('does not render an email address', async () => {
    const wrapper = await mountSuspended(AboutSection)
    const html = wrapper.html()

    expect(html).not.toMatch(/@/)
    expect(html).not.toMatch(/mailto:/i)
    expect(wrapper.text()).not.toMatch(/gmail/i)
  })
})
