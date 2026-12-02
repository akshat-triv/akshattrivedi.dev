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
    expect(pkg.dependencies.three).toBeTruthy()
    expect(pkg.dependencies['animate.css']).toBeTruthy()
    expect(pkg.dependencies['@nuxt/fonts']).toBeTruthy()
    expect(pkg.devDependencies['@nuxt/eslint']).toBeTruthy()
    expect(pkg.devDependencies['@nuxt/test-utils']).toBeTruthy()
    expect(pkg.devDependencies.vitest).toBeTruthy()
  })

  it('configures production site url and root baseURL', () => {
    const config = readFileSync(new URL('../../nuxt.config.ts', import.meta.url), 'utf8')
    expect(config).toContain('baseURL: \'/\'')
    expect(config).toContain('ssr: true')
    expect(config).toContain('https://akshattrivedi.dev')
  })
})
