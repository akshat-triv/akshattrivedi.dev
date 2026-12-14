import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const workflowPath = resolve(process.cwd(), '.github/workflows/deploy.yml')
const outputPublic = resolve(process.cwd(), '.output/public')
const generatedHome = join(outputPublic, 'index.html')

describe('GitHub Pages deploy workflow', () => {
  it('defines a minimal Pages deploy pipeline with validation and generate', () => {
    expect(existsSync(workflowPath)).toBe(true)

    const workflow = readFileSync(workflowPath, 'utf8')

    expect(workflow).toMatch(/^name:\s*Deploy\b/m)
    expect(workflow).toContain('branches:')
    expect(workflow).toContain('- main')
    expect(workflow).toContain('workflow_dispatch:')

    expect(workflow).toContain('contents: read')
    expect(workflow).toContain('pages: write')
    expect(workflow).toContain('id-token: write')

    expect(workflow).toContain('pnpm/action-setup@v4')
    expect(workflow).toContain('node-version-file: .nvmrc')
    expect(workflow).toContain('cache: pnpm')
    expect(workflow).toContain('pnpm install --frozen-lockfile')
    expect(workflow).toContain('pnpm lint')
    expect(workflow).toContain('pnpm typecheck')
    expect(workflow).toContain('pnpm test')
    expect(workflow).toContain('pnpm generate')
    expect(workflow).toContain('NUXT_PUBLIC_SUPABASE_URL:')
    expect(workflow).toContain('NUXT_PUBLIC_SUPABASE_ANON_KEY:')
    expect(workflow).toContain('secrets.NUXT_PUBLIC_SUPABASE_ANON_KEY')
    expect(workflow).toContain('NUXT_PUBLIC_ENGAGEMENT_API_BASE_URL:')
    expect(workflow).toContain('NUXT_PUBLIC_NEWSLETTER_API_BASE_URL:')
    expect(workflow).toContain('vars.NUXT_PUBLIC_NEWSLETTER_API_BASE_URL')
    expect(workflow).toContain('NUXT_PUBLIC_CHESS_MODE:')
    expect(workflow).toContain('vars.NUXT_PUBLIC_CHESS_MODE || \'disabled\'')
    expect(workflow).toContain('NUXT_PUBLIC_CHESS_API_BASE_URL:')
    expect(workflow).toContain('NUXT_PUBLIC_CHESS_API_ANON_KEY:')
    expect(workflow).toContain('secrets.NUXT_PUBLIC_CHESS_API_ANON_KEY')
    expect(workflow).toContain('NUXT_PUBLIC_ADS_MODE:')
    expect(workflow).toContain('vars.NUXT_PUBLIC_ADS_MODE || \'disabled\'')
    expect(workflow).toContain('NUXT_PUBLIC_ADSENSE_CLIENT:')
    expect(workflow).toContain('NUXT_PUBLIC_ADSENSE_SIDEBAR_SLOT:')
    expect(workflow).not.toMatch(/SERVICE_ROLE/)
    expect(workflow).not.toMatch(/RESEND_API_KEY\s*:/)
    expect(workflow).not.toMatch(/NEWSLETTER_PUBLISH_SECRET\s*:/)

    expect(workflow).toContain('actions/upload-pages-artifact@v3')
    expect(workflow).toContain('path: .output/public')
    expect(workflow).toContain('actions/deploy-pages@v4')
    expect(workflow).toContain('environment:')
    expect(workflow).toContain('name: github-pages')

    // Lightweight YAML smoke: no tab indentation; required top-level keys present.
    expect(workflow).not.toMatch(/^\t/m)
    for (const key of ['name:', 'on:', 'permissions:', 'concurrency:', 'jobs:']) {
      expect(workflow).toContain(key)
    }
  })

  it('includes public/CNAME for the custom domain', () => {
    const cnamePath = resolve(process.cwd(), 'public/CNAME')
    expect(existsSync(cnamePath)).toBe(true)
    expect(readFileSync(cnamePath, 'utf8').trim()).toBe('akshattrivedi.dev')
  })

  it('includes public/ads.txt with the owner-supplied authorised seller line', () => {
    const adsTxtPath = resolve(process.cwd(), 'public/ads.txt')
    expect(existsSync(adsTxtPath)).toBe(true)
    expect(readFileSync(adsTxtPath, 'utf8').trim()).toBe(
      'google.com, pub-8568794476723955, DIRECT, f08c47fec0942fa0',
    )
  })
})

describe('generated static bundle safety', () => {
  const hasGeneratedOutput = existsSync(generatedHome)

  it.skipIf(!hasGeneratedOutput)('does not publish the resume or env files', () => {
    const names = collectRelativePaths(outputPublic)
    expect(names.some(name => name.endsWith('Profile.pdf'))).toBe(false)
    expect(names.some(name => /(^|\/)\.env($|\.)/.test(name))).toBe(false)
  })

  it.skipIf(!hasGeneratedOutput)('publishes ads.txt at the site root', () => {
    const generatedAdsTxt = join(outputPublic, 'ads.txt')
    expect(existsSync(generatedAdsTxt)).toBe(true)
    expect(readFileSync(generatedAdsTxt, 'utf8').trim()).toBe(
      'google.com, pub-8568794476723955, DIRECT, f08c47fec0942fa0',
    )
  })

  it.skipIf(!hasGeneratedOutput)('does not embed obvious secret-looking tokens', () => {
    const htmlAndText = collectRelativePaths(outputPublic)
      .filter(name => /\.(html|xml|txt|js|json)$/i.test(name))
      .slice(0, 200)

    const secretPattern = /(?:SUPABASE_SERVICE_ROLE|NEWSLETTER_PUBLISH_SECRET|RESEND_API_KEY|re_[A-Za-z0-9]{20,}|BEGIN (?:RSA )?PRIVATE KEY|sk_live_|ghp_[A-Za-z0-9]{20,})/

    for (const relativePath of htmlAndText) {
      const contents = readFileSync(join(outputPublic, relativePath), 'utf8')
      expect(contents, relativePath).not.toMatch(secretPattern)
    }
  })
})

function collectRelativePaths(root: string, prefix = ''): string[] {
  const entries = readdirSync(root, { withFileTypes: true })
  const paths: string[] = []

  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) {
      paths.push(...collectRelativePaths(join(root, entry.name), relative))
    }
    else {
      paths.push(relative)
    }
  }

  return paths
}
