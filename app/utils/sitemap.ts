import { toContentPath } from './normalizePageUrl'
import { SITE_URL, STATIC_PUBLIC_PATHS, buildAbsoluteAssetUrl, buildCanonicalUrl } from './site'

export interface SitemapUrlEntry {
  loc: string
  lastmod?: string
}

/**
 * Builds sitemap entries for static pages and published article paths.
 */
export function buildSitemapEntries(
  articlePaths: string[],
  staticPaths: readonly string[] = STATIC_PUBLIC_PATHS,
  origin: string = SITE_URL,
): SitemapUrlEntry[] {
  const paths = [...staticPaths, ...articlePaths]
  const seen = new Set<string>()
  const entries: SitemapUrlEntry[] = []

  for (const path of paths) {
    const normalized = toContentPath(path)
    if (seen.has(normalized)) {
      continue
    }
    seen.add(normalized)
    entries.push({
      loc: buildCanonicalUrl(normalized, origin),
    })
  }

  return entries
}

export function buildSitemapXml(
  entries: SitemapUrlEntry[],
): string {
  const urls = entries.map((entry) => {
    const lines = [
      '  <url>',
      `    <loc>${escapeXml(entry.loc)}</loc>`,
    ]

    if (entry.lastmod) {
      lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`)
    }

    lines.push('  </url>')
    return lines.join('\n')
  }).join('\n')

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    '',
  ].join('\n')
}

export function buildRobotsTxt(origin: string = SITE_URL): string {
  const sitemapUrl = buildAbsoluteAssetUrl('/sitemap.xml', origin)

  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n')
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll('\'', '&apos;')
}
