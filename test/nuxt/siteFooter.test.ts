import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import SiteFooter from '../../app/components/layout/SiteFooter.vue'
import { socialLinks } from '../../app/data/social'

describe('SiteFooter', () => {
  it('exposes the three approved external profile links with safe rel attributes', async () => {
    const wrapper = await mountSuspended(SiteFooter)
    const anchors = wrapper.findAll('a')

    expect(anchors).toHaveLength(socialLinks.length)

    for (const link of socialLinks) {
      const anchor = anchors.find(item => item.attributes('href') === link.href)

      expect(anchor).toBeTruthy()
      expect(anchor!.text()).toBe(link.label)
      expect(anchor!.attributes('target')).toBe('_blank')
      expect(anchor!.attributes('rel')).toBe('noopener noreferrer')
    }

    expect(wrapper.html()).not.toMatch(/mailto:|@gmail\.com|@outlook\.com/i)
  })
})
