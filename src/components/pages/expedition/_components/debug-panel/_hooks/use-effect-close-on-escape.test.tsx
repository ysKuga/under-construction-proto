import { act, fireEvent, renderHook } from '@testing-library/react'

import { useKeyLayer } from '@/hooks/use-key-layer'

import { useEffectCloseOnEscape } from './use-effect-close-on-escape'

/** ポップオーバーの開閉を知らせる `toggle` event を発行する */
const dispatchToggle = (popover: HTMLDivElement, newState: string) =>
  act(() => {
    popover.dispatchEvent(Object.assign(new Event('toggle'), { newState }))
  })

/** `hidePopover` を spy にしたポップオーバーの要素を作る（jsdom は Popover API 未実装） */
const createPopover = () =>
  Object.assign(document.createElement('div'), {
    hidePopover: vi.fn<() => void>(),
  })

describe('useEffectCloseOnEscape', () => {
  it('開いた時点で最上位へ積み、Esc で閉じて既定の処理を止める', () => {
    const popover = createPopover()
    const lower = vi.fn<() => void>()

    renderHook(() => {
      // 先に有効な層（選択肢パネル等）
      useKeyLayer('Escape', lower)
      useEffectCloseOnEscape({ current: popover })
    })
    dispatchToggle(popover, 'open')
    /** 既定の処理が止められなかったか */
    const notPrevented = fireEvent.keyDown(window, { key: 'Escape' })

    expect(popover.hidePopover).toHaveBeenCalledTimes(1)
    expect(notPrevented).toBe(false)
    expect(lower).not.toHaveBeenCalled()
  })

  it('閉じた後は層を外し、Esc を下の層へ渡す', () => {
    const popover = createPopover()
    const lower = vi.fn<() => void>()

    renderHook(() => {
      useKeyLayer('Escape', lower)
      useEffectCloseOnEscape({ current: popover })
    })
    dispatchToggle(popover, 'open')
    dispatchToggle(popover, 'closed')
    fireEvent.keyDown(window, { key: 'Escape' })

    expect(popover.hidePopover).not.toHaveBeenCalled()
    expect(lower).toHaveBeenCalledTimes(1)
  })

  it('開いたままアンマウントしても層を残さない', () => {
    const popover = createPopover()

    const { unmount } = renderHook(() =>
      useEffectCloseOnEscape({ current: popover }),
    )
    dispatchToggle(popover, 'open')
    unmount()
    fireEvent.keyDown(window, { key: 'Escape' })

    expect(popover.hidePopover).not.toHaveBeenCalled()
  })
})
