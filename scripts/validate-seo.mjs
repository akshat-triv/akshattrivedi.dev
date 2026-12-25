#!/usr/bin/env node
/**
 * Scan generated HTML and sitemap output for trailing-slash SEO issues.
 *
 * Usage: node scripts/validate-seo.mjs
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import process from 'node:process'

const SITE_URL = 'https://akshattrivedi.dev'
const outputPublic = resolve(process.cwd(), '.output/public')

const RESOURCE_PREFIXES = ['/_nuxt/', '/api/', '/images/']
const RESOURCE_EXTENSIONS = new Set([
  'js', 'mjs', 'cjs', 'css', 'map', 'json', 'xml', 'txt',
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'svg', 'ico',
  'pdf', 'woff', 'woff2', 'ttf', 'eot', 'webmanifest', 'wasm',
])

function walkHtmlFiles(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry)
    const stats = statSync(fullPath)
    if (stats.isDirectory()) {
      walkHtmlFiles(fullPath, files)
      continue
    }
    if (entry.endsWith('.html')) {
      files.push(fullPath)
    }
  }
  return files
}

function splitHref(href) {
  const hashIndex = href.indexOf('#')
  const withoutHash = hashIndex === -1 ? href : href.slice(0, hashIndex)
  const searchIndex = withoutHash.indexOf('?')
  return {
    pathname: searchIndex === -1 ? withoutHash : withoutHash.slice(0, searchIndex),
    search: searchIndex === -1 ? '' : withoutHash.slice(searchIndex),
  }
}

function isResourcePath(pathname) {
  if (!pathname || pathname === '/') {
    return false
  }

  if (RESOURCE_PREFIXES.some(prefix => pathname === prefix.slice(0, -1) || pathname.startsWith(prefix))) {
    return true
  }

  if (pathname === '/_payload.json' || pathname.endsWith('/_payload.json')) {
    return true
  }

  const lastSegment = pathname.split('/').filter(Boolean).at(-1) ?? ''
  const dotIndex = lastSegment.lastIndexOf('.')
  if (dotIndex <= 0) {
    return false
  }

  if (pathname === '/blog' || pathname.startsWith('/blog/')) {
    return lastSegment === '_payload.json'
  }

  return RESOURCE_EXTENSIONS.has(lastSegment.slice(dotIndex + 1).toLowerCase())
}

function isInternalPageHref(href) {
  if (!href || href.startsWith('#') || href.startsWith('?') || href.startsWith('mailto:') || href.startsWith('tel:')) {
    return false
  }

  if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('//')) {
    return false
  }

  if (!href.startsWith('/')) {
    return false
  }

  const { pathname } = splitHref(href)
  return !isResourcePath(pathname)
}

function pageHrefMissingSlash(href) {
  const { pathname } = splitHref(href)
  return pathname !== '/' && !pathname.endsWith('/')
}

function generatedFileForPagePath(pathname) {
  const contentPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
  if (contentPath === '/') {
    return join(outputPublic, 'index.html')
  }

  return join(outputPublic, contentPath.slice(1), 'index.html')
}

function extractAttrs(html, pattern) {
  return [...html.matchAll(pattern)].map(match => match[1] ?? '')
}

function main() {
  if (!existsSync(join(outputPublic, 'index.html'))) {
    console.error('Missing .output/public/index.html. Run pnpm generate first.')
    process.exit(1)
  }

  const htmlFiles = walkHtmlFiles(outputPublic)
  const issues = []
  let pageLinksChecked = 0
  let canonicalsChecked = 0
  let ogUrlsChecked = 0
  let jsonLdUrlsChecked = 0

  for (const file of htmlFiles) {
    const html = readFileSync(file, 'utf8')
    const relativeFile = relative(outputPublic, file).split(sep).join('/')
    const hrefs = extractAttrs(html, /\shref="([^"]*)"/g)
    const canonicals = extractAttrs(html, /<link[^>]*rel="canonical"[^>]*href="([^"]*)"/g)
    const ogUrls = extractAttrs(html, /<meta[^>]*property="og:url"[^>]*content="([^"]*)"/g)
    const jsonLdBlocks = extractAttrs(html, /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)

    const isFallbackShell = relativeFile === '200.html' || relativeFile === '404.html'
    if (!isFallbackShell && canonicals.length !== 1) {
      issues.push(`${relativeFile}: expected exactly one canonical, found ${canonicals.length}`)
    }
    if (isFallbackShell && canonicals.length > 1) {
      issues.push(`${relativeFile}: expected at most one canonical, found ${canonicals.length}`)
    }

    for (const canonical of canonicals) {
      canonicalsChecked += 1
      if (!canonical.startsWith(`${SITE_URL}/`)) {
        issues.push(`${relativeFile}: canonical is not an absolute production URL (${canonical})`)
      }
      const canonicalPath = canonical.slice(SITE_URL.length)
      if (pageHrefMissingSlash(canonicalPath) || canonical.includes('#') || canonical.includes('?')) {
        issues.push(`${relativeFile}: canonical missing trailing slash or includes query/hash (${canonical})`)
      }
    }

    for (const ogUrl of ogUrls) {
      ogUrlsChecked += 1
      let ogPath = ogUrl
      let isProductionUrl = false

      if (ogUrl.startsWith('/')) {
        isProductionUrl = true
      } else {
        try {
          const parsed = new URL(ogUrl)
          isProductionUrl = parsed.origin === SITE_URL
          ogPath = parsed.pathname
        } catch {
          isProductionUrl = false
        }
      }

      if (!isProductionUrl || pageHrefMissingSlash(ogPath)) {
        issues.push(`${relativeFile}: og:url is not a trailing-slash production page URL (${ogUrl})`)
      }
    }

    for (const block of jsonLdBlocks) {
      const urls = [...block.matchAll(/"(?:url|@id)"\s*:\s*"(https:\/\/akshattrivedi\.dev[^"]*)"/g)]
      for (const match of urls) {
        const value = match[1] ?? ''
        if (value.includes('/#')) {
          continue
        }
        jsonLdUrlsChecked += 1
        const path = value.slice(SITE_URL.length)
        if (pageHrefMissingSlash(path)) {
          issues.push(`${relativeFile}: JSON-LD page URL missing trailing slash (${value})`)
        }
      }
    }

    for (const href of hrefs) {
      if (isResourcePath(splitHref(href).pathname) && /\/[^/?#]+\.[a-z0-9]+\/(?:$|[?#])/i.test(href)) {
        issues.push(`${relativeFile}: asset URL incorrectly gained a trailing slash (${href})`)
      }

      if (!isInternalPageHref(href)) {
        continue
      }

      pageLinksChecked += 1
      if (pageHrefMissingSlash(href)) {
        issues.push(`${relativeFile}: internal page link missing trailing slash (${href})`)
      }

      const { pathname } = splitHref(href)
      const generated = generatedFileForPagePath(pathname)
      if (!existsSync(generated) && pathname !== '/404.html') {
        issues.push(`${relativeFile}: internal page URL has no generated page (${href})`)
      }
    }
  }

  const sitemapPath = join(outputPublic, 'sitemap.xml')
  if (!existsSync(sitemapPath)) {
    issues.push('sitemap.xml is missing')
  }

  const sitemap = existsSync(sitemapPath) ? readFileSync(sitemapPath, 'utf8') : ''
  const sitemapLocs = extractAttrs(sitemap, /<loc>([^<]+)<\/loc>/g)
  const seenLocs = new Set()

  for (const loc of sitemapLocs) {
    if (seenLocs.has(loc)) {
      issues.push(`duplicate sitemap entry (${loc})`)
    }
    seenLocs.add(loc)

    if (!loc.startsWith(`${SITE_URL}/`)) {
      issues.push(`sitemap loc is not an absolute production URL (${loc})`)
      continue
    }

    const path = loc.slice(SITE_URL.length)
    if (isResourcePath(path)) {
      issues.push(`sitemap includes a non-page resource (${loc})`)
      continue
    }

    if (pageHrefMissingSlash(path)) {
      issues.push(`sitemap page URL missing trailing slash (${loc})`)
    }

    if (!existsSync(generatedFileForPagePath(path))) {
      issues.push(`sitemap URL has no generated page (${loc})`)
    }
  }

  const summary = {
    htmlFiles: htmlFiles.length,
    pageLinksChecked,
    canonicalsChecked,
    ogUrlsChecked,
    jsonLdUrlsChecked,
    sitemapEntries: sitemapLocs.length,
    issues: issues.length,
  }

  console.log(JSON.stringify(summary, null, 2))

  if (issues.length > 0) {
    for (const issue of issues) {
      console.error(issue)
    }
    process.exit(1)
  }
}

main()
