import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { portfolio } from '../../app/data/portfolio'
import JourneySection from '../../app/components/home/JourneySection.vue'

describe('HomeJourneySection', () => {
  it('renders Maersk roles in reverse-chronological order', async () => {
    const wrapper = await mountSuspended(JourneySection)
    const text = wrapper.text()
    const list = wrapper.get('[data-testid="journey-list"]')
    const items = list.findAll('li')

    expect(text).toContain(portfolio.journey.heading)
    expect(text).toContain(portfolio.journey.lede)
    expect(items).toHaveLength(3)

    const renderedTitles = items.map(item =>
      item.get('.journey__title').text(),
    )

    expect(renderedTitles).toEqual([
      'Software Engineer',
      'Associate Software Engineer',
      'SDE Intern',
    ])

    for (const role of portfolio.journey.roles) {
      const item = wrapper.get(`[data-testid="journey-role-${role.id}"]`)
      expect(item.text()).toContain(role.company)
      expect(item.text()).toContain(role.start)
      expect(item.text()).toContain(role.end)
      expect(item.text()).toContain(role.location)
      expect(item.text()).toContain(role.description)
    }
  })

  it('does not render non-Maersk employers or email', async () => {
    const wrapper = await mountSuspended(JourneySection)
    const html = wrapper.html()
    const text = wrapper.text()

    expect(text).not.toMatch(/TalkingMart/i)
    expect(text).not.toMatch(/KoiReader/i)
    expect(html).not.toMatch(/@/)
    expect(html).not.toMatch(/mailto:/i)
  })
})
