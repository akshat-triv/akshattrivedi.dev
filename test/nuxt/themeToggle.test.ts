import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ThemeToggle from '../../app/components/layout/ThemeToggle.vue'

describe('ThemeToggle', () => {
  it('exposes an accessible name for the theme control', async () => {
    const wrapper = await mountSuspended(ThemeToggle)
    const button = wrapper.get('button')

    expect(button.attributes('aria-label')).toMatch(/theme/i)
    expect(button.attributes('type')).toBe('button')
  })
})
