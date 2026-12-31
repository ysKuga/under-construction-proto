import { useState } from 'react'

import { useEventListener } from '@/hooks/event'

import { BOT_CLICK, CLICKS_TO_DROP } from '../index.constants'
import type { UseHomeReturn } from '../index.types'

/** `useClickCount` の引数 */
type UseClickCountOptions = {
  /** 最後のクリックでない時に、bot を跳ねさせる処理 */
  onJump: () => void
} & Pick<UseHomeReturn, 'eventTarget'>

/** `useClickCount` の戻り値 */
type UseClickCountReturn = {
  /** 必要な回数のクリックが済んだか */
  isReady: boolean
} & Pick<UseHomeReturn, 'ringCount'>

/**
 * bot のクリックを、必要な回数まで数える
 *
 * @param options bot と共有する EventTarget・跳ねさせる処理
 */
export const useClickCount = ({
  eventTarget,
  onJump,
}: UseClickCountOptions): UseClickCountReturn => {
  /** 足元の輪の数（bot をクリックした回数） */
  const [ringCount, setRingCount] = useState(0)
  /** 必要な回数のクリックが済んだか */
  const isReady = ringCount >= CLICKS_TO_DROP

  useEventListener(
    BOT_CLICK,
    () => {
      // クリックが済んでいる: 落ちるのを待つ間のため、何もしない
      if (isReady) return

      /** このクリックを含めた回数 */
      const nextCount = ringCount + 1
      /** 最後のクリックか */
      const isLast = nextCount >= CLICKS_TO_DROP

      setRingCount(nextCount)

      // 最後のクリックでない: 跳ねる
      if (!isLast) onJump()
    },
    { target: eventTarget },
  )

  return { isReady, ringCount }
}
