import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const workflowPath = resolve(process.cwd(), '.github/workflows/release.yml')
const releasercPath = resolve(process.cwd(), '.releaserc.json')

describe('Release workflow', () => {
  it('defines a gated semantic-release pipeline independent from Pages', () => {
    expect(existsSync(workflowPath)).toBe(true)

    const workflow = readFileSync(workflowPath, 'utf8')

    expect(workflow).toMatch(/^name:\s*Release\b/m)
    expect(workflow).toContain('branches:')
    expect(workflow).toContain('- main')
    expect(workflow).toContain('workflow_dispatch:')
    expect(workflow).toContain('dry_run:')

    expect(workflow).toContain('contents: write')
    expect(workflow).not.toMatch(/pages:\s*write/)
    expect(workflow).not.toMatch(/issues:\s*write/)
    expect(workflow).not.toMatch(/pull-requests:\s*write/)

    expect(workflow).toContain('group: release')
    expect(workflow).toContain('cancel-in-progress: false')

    expect(workflow).toContain('fetch-depth: 0')
    expect(workflow).toContain('pnpm/action-setup@v4')
    expect(workflow).toContain('node-version-file: .nvmrc')
    expect(workflow).toContain('pnpm install --frozen-lockfile')
    expect(workflow).toContain('SEMANTIC_RELEASE_ENABLED')
    expect(workflow).toContain('pnpm release:dry-run')
    expect(workflow).toContain('pnpm release')
    expect(workflow).toContain('secrets.GITHUB_TOKEN')

    expect(workflow).not.toContain('actions/deploy-pages')
    expect(workflow).not.toContain('actions/upload-pages-artifact')
    expect(workflow).not.toMatch(/NEWSLETTER_PUBLISH_SECRET|RESEND_API_KEY|SERVICE_ROLE/)

    expect(workflow).not.toMatch(/^\t/m)
    for (const key of ['name:', 'on:', 'permissions:', 'concurrency:', 'jobs:']) {
      expect(workflow).toContain(key)
    }
  })

  it('keeps releaserc aligned with locked release conventions', () => {
    expect(existsSync(releasercPath)).toBe(true)

    const config = JSON.parse(readFileSync(releasercPath, 'utf8')) as {
      branches: string[]
      tagFormat: string
      plugins: unknown[]
    }

    expect(config.branches).toEqual(['main'])
    expect(config.tagFormat).toBe('v${version}')

    const serialized = JSON.stringify(config)
    expect(serialized).toContain('@semantic-release/changelog')
    expect(serialized).toContain('@semantic-release/npm')
    expect(serialized).toContain('@semantic-release/git')
    expect(serialized).toContain('@semantic-release/github')
    expect(serialized).toContain('npmPublish')
    expect(serialized).toContain('[skip ci]')
    expect(serialized).toContain('Release v<%= nextRelease.version %>')
    expect(serialized).toContain('"successComment":false')
    expect(serialized).toContain('"failTitle":false')
    expect(serialized).toContain('"preset":"conventionalcommits"')
    expect(serialized).toContain('"type":"content"')
    expect(serialized).toContain('"release":"patch"')
    expect(serialized).toContain('"section":"Content"')
  })

  it('installs the conventionalcommits preset required by semantic-release 25', () => {
    const packageJson = JSON.parse(
      readFileSync(resolve(process.cwd(), 'package.json'), 'utf8'),
    ) as { devDependencies?: Record<string, string> }

    expect(packageJson.devDependencies?.['conventional-changelog-conventionalcommits']).toMatch(
      /^\^9\./,
    )
  })
})
