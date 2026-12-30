import { useCallback } from 'react'

import { useHexStageHandleRef } from '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle'
import { Actor } from '@/types/theater/actor'

import { usePlayPerformance } from '../_hooks/use-play-performance'

import { createDropPerformance } from './_lib/create-drop-performance'

/**
 * actor を画面の上から落とす関数を返す
 *
 * - 第 2 引数の `onEnd` は、着地の弾みが収まった時に呼ばれる
 */
export const usePlayDrop = () => {
  const hexStageHandleRef = useHexStageHandleRef()
  const playPerformance = usePlayPerformance()

  return useCallback(
    (actorId: Actor['id'], onEnd: () => void) => {
      playPerformance(
        actorId,
        createDropPerformance((isTopOpen) =>
          hexStageHandleRef.current?.setTopOpen(isTopOpen),
        ),
        onEnd,
      )
    },
    [hexStageHandleRef, playPerformance],
  )
}
