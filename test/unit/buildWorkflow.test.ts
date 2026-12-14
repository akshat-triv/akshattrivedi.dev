import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const workflowPath = resolve(process.cwd(), '.github/workflows/build.yml')

describe('PR Build workflow', () => {
  it('keeps chess and ads disabled during PR generates', () => {
    expect(existsSync(workflowPath)).toBe(true)

    const workflow = readFileSync(workflowPath, 'utf8')

    expect(workflow).toMatch(/^name:\s*Build\b/m)
    expect(workflow).toContain('pull_request:')
    expect(workflow).toContain('pnpm generate')
    expect(workflow).toContain('NUXT_PUBLIC_CHESS_MODE: disabled')
    expect(workflow).toContain('NUXT_PUBLIC_ADS_MODE: disabled')
    expect(workflow).not.toMatch(/NUXT_PUBLIC_ADS_MODE:\s*live/)
    expect(workflow).not.toMatch(/NUXT_PUBLIC_ADS_MODE:\s*mock/)
  })
})
