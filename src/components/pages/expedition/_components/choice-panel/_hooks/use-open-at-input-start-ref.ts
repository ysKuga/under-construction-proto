import { RefObject, useEffect, useRef } from 'react'

/**
 * 直近の操作（ポインター・キー）を始めた時点で、パネルが開いていたかを持つ ref
 *
 * - パネルの外のクリックで開閉を切り替えるために使う
 *   - `popover="auto"` は `click` より先に、外側のクリックとしてブラウザが閉じる
 *   - `click` の時点の開閉で切り替えると、閉じた直後に開き直してしまう
 * - キー操作でも記録する。ポインターで閉じた時の値が残り、キーで開けなくなるのを防ぐ
 *
 * @param open パネルが開いているか
 */
export const useOpenAtInputStartRef = (open: boolean): RefObject<boolean> => {
  /** 操作を始めた時点でパネルが開いていたか */
  const openAtInputStartRef = useRef(false)

  useEffect(() => {
    // 操作の開始時点の開閉を記録する
    /** 現在の開閉を記録する */
    const record = () => {
      openAtInputStartRef.current = open
    }

    document.addEventListener('pointerdown', record, { capture: true })
    document.addEventListener('keydown', record, { capture: true })

    return () => {
      document.removeEventListener('pointerdown', record, { capture: true })
      document.removeEventListener('keydown', record, { capture: true })
    }
  }, [open])

  return openAtInputStartRef
}
