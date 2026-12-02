import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import IndexPage from '../../app/pages/index.vue'

describe('nuxt smoke', () => {
  it('boots the Nuxt environment and mounts the homepage shell', async () => {
    const wrapper = await mountSuspended(IndexPage)
    expect(wrapper.text()).toContain('Akshat Trivedi')
    expect(wrapper.text()).toContain('Blog')
  })
})
