import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import IndexPage from '../../app/pages/index.vue'
import DefaultLayout from '../../app/layouts/default.vue'

describe('nuxt smoke', () => {
  it('boots the Nuxt environment and mounts the homepage shell', async () => {
    const wrapper = await mountSuspended(IndexPage)
    const text = wrapper.text()

    expect(text).toContain('Akshat Trivedi')
    expect(text).toContain('Software Engineer · Full Stack Developer')
    expect(text).toMatch(/read the blog/i)
    expect(text).toContain('Contact / Connect')

    const heroIndex = text.indexOf('Akshat Trivedi')
    const articlesIndex = text.indexOf('Highlighted Articles')
    const aboutIndex = text.indexOf('About and Expertise')
    const journeyIndex = text.indexOf('Professional Journey')
    const contactIndex = text.indexOf('Contact / Connect')

    expect(heroIndex).toBeGreaterThanOrEqual(0)
    expect(articlesIndex).toBeGreaterThan(heroIndex)
    expect(aboutIndex).toBeGreaterThan(articlesIndex)
    expect(journeyIndex).toBeGreaterThan(aboutIndex)
    expect(contactIndex).toBeGreaterThan(journeyIndex)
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
