import { useCallback } from 'react'

import { isPerforming } from '../_lib/is-performing'
import { usePlayerActivityStoreApi } from '../_stores/player-activity'
import { useTimelineStoreApi } from '../_stores/timeline'

/**
 * 今リセットできるかを調べる関数を返す
 *
 * - player が停止中（移動中・EN スポットで補給中でない）で、演出の最中でなければできる
 */
export const useCanReset = () => {
  const playerActivityStoreApi = usePlayerActivityStoreApi()
  const timelineStoreApi = useTimelineStoreApi()

  return useCallback(
    (): boolean =>
      playerActivityStoreApi.getState().activity === 'idle' &&
      !isPerforming(timelineStoreApi.getState().timeline),
    [playerActivityStoreApi, timelineStoreApi],
  )
}
