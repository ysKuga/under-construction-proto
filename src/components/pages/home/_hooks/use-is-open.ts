import { useEffect, useEffectEvent, useState } from 'react'

import { OPEN_DELAY_MS } from '../index.constants'
import type { UseHomeReturn } from '../index.types'

/** `useIsOpen` の引数 */
type UseIsOpenOptions = {
  /** 必要な回数のクリックが済んだか */
  isReady: boolean
  /** 穴が開く時の処理 */
  onOpen: () => void
}

/**
 * 必要な回数のクリックが済んだ後、間をおいて穴を開ける
 *
 * @param options クリックが済んだか・穴が開く時の処理
 */
export const useIsOpen = ({
  isReady,
  onOpen,
}: UseIsOpenOptions): UseHomeReturn['isOpen'] => {
  /** 穴が開いているか */
  const [isOpen, setIsOpen] = useState(false)

  /** 穴を開ける */
  const open = useEffectEvent(() => {
    setIsOpen(true)
    onOpen()
  })

  // クリックが済んだら、最後の輪が広がり切るのを待って穴を開ける
  useEffect(() => {
    // クリックが済んでいない: 何もしない
    if (!isReady) return

    /** 穴を開けるタイマー */
    const timer = setTimeout(() => open(), OPEN_DELAY_MS)

    return () => clearTimeout(timer)
  }, [isReady])

  return isOpen
}
