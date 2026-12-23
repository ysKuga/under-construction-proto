import { useCallback } from 'react'

import { Actor } from '@/types/theater/actor'

import { useEffectMoveEnd } from '../../../../../_hooks/use-effect-move-end'
import { useActorsStoreApi } from '../../../../../_stores/actors'

/**
 * actor の移動中の項目が外れたら、歩行を止める
 *
 * - microtask の後に読み直し、まだ外れていれば止める
 *   - 自動移動では、外れた直後に同じ処理の中で次のマスへ進み、項目が付き直すため
 *
 * @param actorId 対象 actor
 * @param stopWalking 歩行を止める（`useMotionOnMove` の `stopWalking`）
 */
export const useEffectStopWalkingOnMoveEnd = (
  actorId: Actor['id'],
  stopWalking: () => void,
): void => {
  const actorsStoreApi = useActorsStoreApi()

  useEffectMoveEnd(
    actorId,
    useCallback(() => {
      queueMicrotask(() => {
        /** 次の移動で項目が付き直したか */
        const isMovingAgain = actorsStoreApi.getState().moving[actorId]

        // 次の移動が続く: 歩行を維持する
        if (isMovingAgain) return

        stopWalking()
      })
    }, [actorId, actorsStoreApi, stopWalking]),
  )
}
