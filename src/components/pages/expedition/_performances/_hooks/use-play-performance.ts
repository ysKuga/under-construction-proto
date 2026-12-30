import { useCallback } from 'react'

import { useActorElementsStoreApi } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actor-elements'
import { Actor } from '@/types/theater/actor'

import { useGameClockStoreApi } from '../../_stores/game-clock'
import { useTimelineStoreApi } from '../../_stores/timeline'
import { playPerformance } from '../_lib/play-performance'
import { ActorPerformance } from '../types'

/**
 * actor の演出を行う関数を返す
 *
 * - 第 3 引数の `onEnd` は、演出が終わった時に呼ばれる
 * - 動きを減らす設定（`prefers-reduced-motion`）でも行う
 */
export const usePlayPerformance = () => {
  const actorElementsStoreApi = useActorElementsStoreApi()
  const gameClockStoreApi = useGameClockStoreApi()
  const timelineStoreApi = useTimelineStoreApi()

  return useCallback(
    (
      actorId: Actor['id'],
      performance: ActorPerformance,
      onEnd?: () => void,
    ) => {
      playPerformance(
        {
          actorElementsStore: actorElementsStoreApi,
          clock: gameClockStoreApi,
          timeline: timelineStoreApi,
        },
        actorId,
        performance,
        onEnd,
      )
    },
    [actorElementsStoreApi, gameClockStoreApi, timelineStoreApi],
  )
}
