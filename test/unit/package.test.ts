import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('package foundation', () => {
  it('defines required scripts and pnpm as the package manager', () => {
    const pkg = JSON.parse(
      readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
    ) as {
      packageManager?: string
      scripts: Record<string, string>
      dependencies: Record<string, string>
      devDependencies: Record<string, string>
    }

    expect(pkg.packageManager).toMatch(/^pnpm@/)
    expect(pkg.scripts.dev).toBeTruthy()
    expect(pkg.scripts.generate).toBeTruthy()
    expect(pkg.scripts.test).toBeTruthy()
    expect(pkg.scripts.lint).toBeTruthy()
    expect(pkg.scripts.typecheck).toBeTruthy()

    expect(pkg.dependencies.sass).toBeTruthy()
    expect(pkg.dependencies['animate.css']).toBeTruthy()
    expect(pkg.dependencies['@nuxt/fonts']).toBeTruthy()
    expect(pkg.dependencies['@supabase/supabase-js']).toBeTruthy()
    expect(pkg.dependencies['chess.js']).toBe('1.4.0')
    expect(pkg.devDependencies['@nuxt/eslint']).toBeTruthy()
    expect(pkg.devDependencies['@nuxt/test-utils']).toBeTruthy()
    expect(pkg.devDependencies.vitest).toBeTruthy()
  })

  it('configures custom-domain baseURL and site url from shared hosting constants', () => {
    const config = readFileSync(new URL('../../nuxt.config.ts', import.meta.url), 'utf8')
    expect(config).toContain('baseURL: APP_BASE_URL')
    expect(config).toContain('siteUrl: SITE_URL')
    expect(config).toContain('supabaseUrl:')
    expect(config).toContain('supabaseAnonKey:')
    expect(config).toContain('engagementApiBaseUrl:')
    expect(config).toContain('newsletterApiBaseUrl:')
    expect(config).toContain('\'/auth/callback\'')
    expect(config).toContain('\'/newsletter/unsubscribe\'')
    expect(config).toContain('chessMode: \'disabled\'')
    expect(config).toContain('chessApiBaseUrl:')
    expect(config).toContain('chessApiAnonKey:')
    expect(config).toContain('chessPollIntervalMs:')
    expect(config).toContain('ssr: true')
    expect(config).toContain('trailingSlash: \'append\'')

    const site = readFileSync(new URL('../../app/utils/site.ts', import.meta.url), 'utf8')
    expect(site).toContain('https://akshattrivedi.dev')
    expect(site).toContain('APP_BASE_URL = \'/\'')
  })
})
