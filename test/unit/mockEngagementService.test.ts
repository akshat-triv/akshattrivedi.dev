import { describe, expect, it } from 'vitest'
import { createMockEngagementService } from '../../app/services/engagement/mockEngagementService'

const TOKEN_A = 'aaa.bbb.ccc'
const TOKEN_B = 'xxx.yyy.zzz'

describe('createMockEngagementService', () => {
  it('lazy-creates engagement and supports idempotent claps', async () => {
    const service = createMockEngagementService({
      resolveUserId: token => token === TOKEN_A ? 'user-a' : token === TOKEN_B ? 'user-b' : null,
    })

    const first = await service.getEngagement('/blog/demo')
    expect(first.slug).toBe('demo')
    expect(first.claps).toBe(0)

    await expect(service.setClap('/blog/demo', true, TOKEN_A)).resolves.toEqual({
      slug: 'demo',
      claps: 1,
      clapped: true,
    })
    await expect(service.setClap('demo', true, TOKEN_A)).resolves.toEqual({
      slug: 'demo',
      claps: 1,
      clapped: true,
    })
    await expect(service.setClap('/blog/demo', true, TOKEN_B)).resolves.toEqual({
      slug: 'demo',
      claps: 2,
      clapped: true,
    })
    await expect(service.setClap('/blog/demo', false, TOKEN_A)).resolves.toEqual({
      slug: 'demo',
      claps: 1,
      clapped: false,
    })
  })
})
