import { describe, expect, it } from 'vitest'
import { socialLinks } from '../../app/data/social'

describe('socialLinks', () => {
  it('includes only the approved professional profiles', () => {
    expect(socialLinks).toEqual([
      {
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/in/akshat-trivedi-18b8301a5',
      },
      {
        label: 'Medium',
        href: 'https://akshattriv.medium.com',
      },
      {
        label: 'GitHub',
        href: 'https://github.com/akshat-triv',
      },
    ])
  })
})
