import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import SiteFooter from '../../app/components/layout/SiteFooter.vue'

describe('SiteFooter', () => {
  it('renders copyright without social profile links', async () => {
    const wrapper = await mountSuspended(SiteFooter)

    expect(wrapper.text()).toMatch(/© \d{4} Akshat Trivedi/)
    expect(wrapper.findAll('a')).toHaveLength(0)
    expect(wrapper.html()).not.toMatch(/mailto:|@gmail\.com|@outlook\.com/i)
  })
})
