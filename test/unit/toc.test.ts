import { describe, expect, it } from 'vitest'
import {
  TOC_MIN_HEADINGS,
  buildTocLinks,
  getArticleTocLinks,
  shouldShowToc,
} from '../../app/utils/toc'

const sampleHeadings = [
  {
    id: 'prefer-explicit-contracts',
    text: 'Prefer explicit contracts',
    depth: 2,
  },
  {
    id: 'keep-components-focused',
    text: 'Keep components focused',
    depth: 2,
    children: [
      {
        id: 'composables',
        text: 'Composables',
        depth: 3,
      },
    ],
  },
  {
    id: 'test-the-seams',
    text: 'Test the seams',
    depth: 2,
  },
]

describe('buildTocLinks', () => {
  it('builds anchor links from a heading list including nested children', () => {
    expect(buildTocLinks(sampleHeadings)).toEqual([
      {
        id: 'prefer-explicit-contracts',
        text: 'Prefer explicit contracts',
        depth: 2,
        href: '#prefer-explicit-contracts',
      },
      {
        id: 'keep-components-focused',
        text: 'Keep components focused',
        depth: 2,
        href: '#keep-components-focused',
      },
      {
        id: 'composables',
        text: 'Composables',
        depth: 3,
        href: '#composables',
      },
      {
        id: 'test-the-seams',
        text: 'Test the seams',
        depth: 2,
        href: '#test-the-seams',
      },
    ])
  })

  it('returns an empty list for missing headings', () => {
    expect(buildTocLinks(undefined)).toEqual([])
    expect(buildTocLinks(null)).toEqual([])
    expect(buildTocLinks([])).toEqual([])
  })

  it('respects maxDepth when flattening', () => {
    const links = buildTocLinks(sampleHeadings, 2)

    expect(links.map(link => link.id)).toEqual([
      'prefer-explicit-contracts',
      'keep-components-focused',
      'test-the-seams',
    ])
  })
})

describe('shouldShowToc', () => {
  it('requires the minimum heading count before showing a TOC', () => {
    expect(shouldShowToc(sampleHeadings.slice(0, 1))).toBe(false)
    expect(shouldShowToc(sampleHeadings.slice(0, TOC_MIN_HEADINGS))).toBe(true)
    expect(shouldShowToc(sampleHeadings)).toBe(true)
  })
})

describe('getArticleTocLinks', () => {
  it('reads links from a Content body.toc object', () => {
    const links = getArticleTocLinks({ links: sampleHeadings })

    expect(links).toHaveLength(4)
    expect(links[0]?.href).toBe('#prefer-explicit-contracts')
  })
})
