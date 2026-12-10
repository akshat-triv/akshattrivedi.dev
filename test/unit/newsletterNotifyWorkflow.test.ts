import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const workflowPath = resolve(process.cwd(), '.github/workflows/newsletter-notify.yml')
const scriptPath = resolve(process.cwd(), 'scripts/newsletter-detect-and-notify.mjs')

describe('Newsletter notify workflow', () => {
  it('defines a guarded workflow_run + workflow_dispatch notifier', () => {
    expect(existsSync(workflowPath)).toBe(true)
    expect(existsSync(scriptPath)).toBe(true)

    const workflow = readFileSync(workflowPath, 'utf8')
    const script = readFileSync(scriptPath, 'utf8')

    expect(workflow).toMatch(/^name:\s*Newsletter notify\b/m)
    expect(workflow).toContain('workflow_run:')
    expect(workflow).toContain('- Deploy')
    expect(workflow).toContain('types:')
    expect(workflow).toContain('- completed')
    expect(workflow).toContain('workflow_dispatch:')
    expect(workflow).toContain('dry_run:')
    expect(workflow).toContain('slug:')

    expect(workflow).toContain('contents: read')
    expect(workflow).toContain('actions: read')
    expect(workflow).toContain('vars.NEWSLETTER_API_BASE_URL')
    expect(workflow).toContain('secrets.NEWSLETTER_PUBLISH_SECRET')
    expect(workflow).toContain('scripts/newsletter-detect-and-notify.mjs')
    expect(workflow).toContain('--dry-run')

    // Mentions in "do not store" comments are fine; never wire Resend into Actions.
    expect(workflow).not.toMatch(/secrets\.RESEND|RESEND_API_KEY\s*:/)
    expect(workflow).not.toMatch(/SERVICE_ROLE/)
    expect(workflow).not.toMatch(/^\t/m)

    expect(script).toContain('POST')
    expect(script).toContain('/api/notify')
    expect(script).toContain('already_sent')
    expect(script).not.toMatch(/RESEND_API_KEY|SERVICE_ROLE/)
  })
})
