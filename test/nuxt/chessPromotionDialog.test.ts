import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { nextTick } from 'vue'
import ChessPromotionDialog from '../../app/components/chess/ChessPromotionDialog.vue'

describe('ChessPromotionDialog', () => {
  it('focuses the first promotion option when opened and traps Tab within the dialog', async () => {
    const wrapper = await mountSuspended(ChessPromotionDialog, {
      props: {
        open: false,
        side: 'black',
      },
      attachTo: document.body,
    })

    await wrapper.setProps({ open: true })
    await nextTick()
    await nextTick()

    const dialog = wrapper.get('[data-testid="chess-promotion-dialog"]')
    const firstOption = wrapper.get('[data-promotion="q"]').element as HTMLButtonElement
    const cancel = wrapper.get('[data-testid="chess-promotion-cancel"]').element as HTMLButtonElement

    expect(document.activeElement).toBe(firstOption)

    cancel.focus()
    expect(document.activeElement).toBe(cancel)

    await dialog.trigger('keydown', { key: 'Tab' })
    expect(document.activeElement).toBe(firstOption)

    await dialog.trigger('keydown', { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(cancel)

    wrapper.unmount()
  })

  it('emits cancel on Escape', async () => {
    const wrapper = await mountSuspended(ChessPromotionDialog, {
      props: {
        open: true,
        side: 'black',
      },
    })

    await wrapper.get('[data-testid="chess-promotion-dialog"]').trigger('keydown', { key: 'Escape' })
    expect(wrapper.emitted('cancel')).toHaveLength(1)
  })
})
