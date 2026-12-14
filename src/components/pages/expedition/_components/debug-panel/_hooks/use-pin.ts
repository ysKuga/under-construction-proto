import { useCallback, useState } from 'react'

import { UseDebugPanelReturn } from '../index.types'

/**
 * ポップオーバーのピン留め状態と切替操作
 *
 * - ポップオーバーは常に `popover="manual"`。ピン留めは Esc で閉じるかのみ切り替える
 * - × で閉じるとピン留めも外れる（選択肢パネルと同じ）
 */
export const usePin = (): Pick<
  UseDebugPanelReturn,
  'handleCloseClick' | 'handlePinClick' | 'pinned'
> => {
  /** ピン留め中か */
  const [pinned, setPinned] = useState(false)
  /** ピン留め ⇔ 解除を切り替える */
  const handlePinClick = useCallback(() => setPinned((current) => !current), [])
  /** ピン留めを外す（× で閉じる時。選択肢パネルと揃える） */
  const handleCloseClick = useCallback(() => setPinned(false), [])

  return { handleCloseClick, handlePinClick, pinned }
}
