import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const outputPublic = resolve(process.cwd(), '.output/public')
const generatedHome = resolve(outputPublic, 'index.html')

/**
 * Optional post-generate checks. Skipped until `pnpm generate` has produced a home page.
 * Run generate locally or in CI before relying on these assertions.
 */
describe('generated SEO artifacts', () => {
  const hasGeneratedOutput = existsSync(generatedHome)

  it.skipIf(!hasGeneratedOutput)('includes sitemap.xml, robots.txt, and rss.xml', () => {
    expect(existsSync(resolve(outputPublic, 'sitemap.xml'))).toBe(true)
    expect(existsSync(resolve(outputPublic, 'robots.txt'))).toBe(true)
    expect(existsSync(resolve(outputPublic, 'rss.xml'))).toBe(true)
  })

  it.skipIf(!hasGeneratedOutput)('prerenders published articles and omits draft HTML', () => {
    expect(existsSync(resolve(outputPublic, 'blog/vues-reactivity-is-better-than-i-realized/index.html'))).toBe(true)
    expect(existsSync(resolve(
      outputPublic,
      'blog/creating-a-customized-alert-and-confirm-modal-in-vue-3/index.html',
    ))).toBe(true)
    expect(existsSync(resolve(outputPublic, 'blog/drafts/notes-on-edge-caching/index.html'))).toBe(false)
  })
})
