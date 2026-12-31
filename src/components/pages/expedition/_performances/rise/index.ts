import { useCallback } from 'react'

import { useHexStageHandleRef } from '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle'
import { Actor } from '@/types/theater/actor'

import { usePlayPerformance } from '../_hooks/use-play-performance'

import { createRisePerformance } from './_lib/create-rise-performance'

/** 上昇の指定 */
type RiseOptions = {
  /** 画面の上へ出た時の処理 */
  onEnd?: () => void
}

/**
 * actor を画面の上へ出るまで上昇させる関数を返す
 *
 * - ステージのリセットまで 1 回だけ行う。上がった actor はリセットで床へ戻る
 */
export const usePlayRise = () => {
  const hexStageHandleRef = useHexStageHandleRef()
  const playPerformance = usePlayPerformance()

  return useCallback(
    (actorId: Actor['id'], { onEnd }: RiseOptions = {}) => {
      playPerformance(
        actorId,
        createRisePerformance({
          setTopOpen: (isTopOpen) =>
            hexStageHandleRef.current?.setTopOpen(isTopOpen),
        }),
        onEnd,
      )
    },
    [hexStageHandleRef, playPerformance],
  )
}
