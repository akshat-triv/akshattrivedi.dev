import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import IndexPage from '../../app/pages/index.vue'
import DefaultLayout from '../../app/layouts/default.vue'

describe('nuxt smoke', () => {
  it('boots the Nuxt environment and mounts the homepage shell', async () => {
    const wrapper = await mountSuspended(IndexPage)
    expect(wrapper.text()).toContain('Akshat Trivedi')
    expect(wrapper.text()).toContain('Software Engineer · Full Stack Developer')
    expect(wrapper.text()).toMatch(/read the blog/i)
  })

  it('renders shared header and footer chrome through the default layout', async () => {
    const wrapper = await mountSuspended(DefaultLayout, {
      slots: {
        default: () => 'Page content',
      },
    })

    expect(wrapper.text()).toContain('Akshat Trivedi')
    expect(wrapper.text()).toContain('Blog')
    expect(wrapper.text()).toContain('LinkedIn')
    expect(wrapper.text()).toContain('Medium')
    expect(wrapper.text()).toContain('GitHub')
    expect(wrapper.text()).toContain('Page content')
    expect(wrapper.get('button').attributes('aria-label')).toMatch(/theme/i)
  })
})
