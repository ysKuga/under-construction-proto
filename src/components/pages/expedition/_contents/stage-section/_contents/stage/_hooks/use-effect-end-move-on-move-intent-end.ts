import { useEffect } from 'react'

import { useActorsStoreApi } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors'

import { useTimelineStoreApi } from '../../../../../_stores/timeline'
import { MOVE_INTENT_ID_PREFIX } from '../../../../../constants'

/**
 * GM の移動の企図の終了で、actor の移動中の項目を外す
 *
 * - 企図の終了: タイムラインの進行中の一覧から外れた時
 * - 外す actor: 企図の `actorId`
 */
export const useEffectEndMoveOnMoveIntentEnd = (): void => {
  const actorsStoreApi = useActorsStoreApi()
  const timelineStoreApi = useTimelineStoreApi()

  useEffect(
    () =>
      // タイムラインを購読し、進行中から外れた移動の企図の actor の移動を終える
      timelineStoreApi.subscribe(({ timeline }, prev) => {
        prev.timeline.active
          .filter(({ intent }) => {
            /** 移動の企図か */
            const isMoveIntent = intent.id.startsWith(MOVE_INTENT_ID_PREFIX)
            /** 進めた後も進行中か */
            const isStillActive = timeline.active.some(
              (active) => active.intent.id === intent.id,
            )

            return isMoveIntent && !isStillActive
          })
          .forEach(({ intent }) =>
            actorsStoreApi.getState().endMove(intent.actorId),
          )
      }),
    [actorsStoreApi, timelineStoreApi],
  )
}
