import { useCallback } from 'react'

import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { useTimelineStoreApi } from '../../../../../_stores/timeline'
import { UseStageReturn } from '../index.types'

/**
 * player の次の移動が控えているかを判定する関数を返す
 *
 * - 自動移動の途中（順番待ちの企図がある間）は `true`。最後のマスへの移動中は `false`
 * - 呼び出し時点のタイムラインで判定する（購読しない）
 */
export const useHasNextMove = (): UseStageReturn['hasNextMove'] => {
  const timelineStoreApi = useTimelineStoreApi()

  return useCallback(
    () =>
      timelineStoreApi
        .getState()
        .timeline.queued.some(({ actorId }) => actorId === PLAYER_ACTOR_ID),
    [timelineStoreApi],
  )
}
