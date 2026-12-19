import { RefObject, useEffect } from 'react'

import { pushKeyLayer } from '@/hooks/use-key-layer'

/**
 * ポップオーバーが開いている間、Esc で閉じる層を `useKeyLayer` へ積む
 *
 * - 層は `toggle` event で命令的に積む・外す（`pushKeyLayer`）。開閉を state に持たず再レンダリングしない
 *   - 開いた時点で最上位へ積む。後から開いたもの（経路提示等）が先に処理される
 * - `popover="manual"` のため、ブラウザ標準の Esc での閉じは走らない
 *
 * @param popoverRef ポップオーバーの要素
 */
export const useEffectCloseOnEscape = (
  popoverRef: RefObject<HTMLDivElement | null>,
): void => {
  useEffect(() => {
    // 開いた時に Esc の層を積み、閉じた時に外す
    /** ポップオーバーの要素 */
    const popover = popoverRef.current

    if (!popover) return

    /** 積んだ層を外す関数（閉じている間は undefined） */
    let removeLayer: (() => void) | undefined

    /** 開閉に合わせて層を積む・外す */
    const handleToggle = (event: Event) => {
      removeLayer?.()
      removeLayer = undefined

      /** 開いたか */
      const opened = (event as ToggleEvent).newState === 'open'

      // 閉じた: 層を積まない
      if (!opened) {
        return
      }

      removeLayer = pushKeyLayer('Escape', (keyEvent) => {
        popover.hidePopover()
        // ブラウザ標準の Esc で `popover="auto"`（選択肢パネル等）まで閉じないよう止める
        keyEvent.preventDefault()
      })
    }

    popover.addEventListener('toggle', handleToggle)

    return () => {
      popover.removeEventListener('toggle', handleToggle)
      removeLayer?.()
    }
  }, [popoverRef])
}
