import { useEffect } from 'react'

import { GameClockStore, TimelineStore } from '../types'

/**
 * 時計の時刻の変化に合わせてタイムラインを進める
 *
 * @param timelineStore 進めるタイムライン
 * @param gameClockStore 時刻を読む時計
 */
export const useEffectRunTimeline = (
  timelineStore: TimelineStore,
  gameClockStore: GameClockStore,
) => {
  // 時計を購読し、時刻が変わるたびタイムラインを進める
  useEffect(
    () =>
      gameClockStore.subscribe(({ now }) =>
        timelineStore.getState().advance(now),
      ),
    [gameClockStore, timelineStore],
  )
}
