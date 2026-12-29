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
 * - 動きを減らす設定（`prefers-reduced-motion`）では、演出も操作の制限も行わない
 */
export const usePlayPerformance = () => {
  const actorElementsStoreApi = useActorElementsStoreApi()
  const gameClockStoreApi = useGameClockStoreApi()
  const timelineStoreApi = useTimelineStoreApi()

  return useCallback(
    (actorId: Actor['id'], performance: ActorPerformance) => {
      // 動きを減らす設定: 演出しない
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      playPerformance(
        {
          actorElementsStore: actorElementsStoreApi,
          clock: gameClockStoreApi,
          timeline: timelineStoreApi,
        },
        actorId,
        performance,
      )
    },
    [actorElementsStoreApi, gameClockStoreApi, timelineStoreApi],
  )
}
