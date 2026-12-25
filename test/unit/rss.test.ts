import { describe, expect, it } from 'vitest'
import { buildRssXml, selectRssArticles } from '../../app/utils/rss'
import { SITE_URL } from '../../app/utils/site'

const sampleArticles = [
  {
    title: 'Draft Notes',
    description: 'Should be excluded',
    date: '2026-12-01',
    path: '/blog/drafts/notes-on-edge-caching',
    draft: true,
  },
  {
    title: 'Older Published',
    description: 'Published earlier',
    date: '2026-11-01',
    path: '/blog/older-published',
    draft: false,
  },
  {
    title: 'Newest Published',
    description: 'Latest published post',
    date: '2026-11-20',
    path: '/blog/newest-published',
    draft: false,
  },
]

describe('selectRssArticles', () => {
  it('includes only non-draft posts sorted by date descending', () => {
    const selected = selectRssArticles(sampleArticles)

    expect(selected.map(article => article.title)).toEqual([
      'Newest Published',
      'Older Published',
    ])
    expect(selected.every(article => article.draft === false)).toBe(true)
  })
})

describe('buildRssXml', () => {
  it('builds an RSS feed with only published articles and correct links', () => {
    const xml = buildRssXml(sampleArticles, {
      title: 'Test Feed',
      description: 'Feed description',
      siteUrl: SITE_URL,
      authorName: 'Akshat Trivedi',
    })

    expect(xml).toContain('<rss version="2.0"')
    expect(xml).toContain('<title>Test Feed</title>')
    expect(xml).toContain(`<link>${SITE_URL}/</link>`)
    expect(xml).toContain(`<atom:link href="${SITE_URL}/rss.xml"`)

    expect(xml).toContain('<title>Newest Published</title>')
    expect(xml).toContain(`<link>${SITE_URL}/blog/newest-published/</link>`)
    expect(xml).toContain(`<guid isPermaLink="true">${SITE_URL}/blog/newest-published/</guid>`)
    expect(xml).toContain('<title>Older Published</title>')
    expect(xml).toContain(`<link>${SITE_URL}/blog/older-published/</link>`)

    expect(xml).not.toContain('Draft Notes')
    expect(xml).not.toContain('/blog/drafts/')
  })

  it('escapes XML special characters in titles and descriptions', () => {
    const xml = buildRssXml([
      {
        title: 'A & B <C>',
        description: 'Quotes "and" apostrophes\'',
        date: '2026-11-01',
        path: '/blog/special',
        draft: false,
      },
    ])

    expect(xml).toContain('<title>A &amp; B &lt;C&gt;</title>')
    expect(xml).toContain('<description>Quotes &quot;and&quot; apostrophes&apos;</description>')
  })
})
