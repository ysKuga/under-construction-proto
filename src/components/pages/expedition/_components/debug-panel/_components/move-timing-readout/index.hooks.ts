import { useCallback, useState } from 'react'

import { useHexStageEventListener } from '@/components/pages/expedition/_stage-components/hex-stage/_events'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { TimelineStoreState } from '@/features/action-timeline/types'

import { useGameClockStoreApi } from '../../../../_stores/game-clock'
import { useTimelineStoreApi } from '../../../../_stores/timeline'
import { MOVE_INTENT_ID_PREFIX } from '../../../../constants'

import { MoveTiming, UseMoveTimingReadoutReturn } from './index.types'

/** 最後に追加した移動の企図の終了時刻。無ければ `undefined` */
const findLastMoveEnd = (state: TimelineStoreState) => {
  /** 移動の企図の終了時刻（終えたもの・進行中のもの） */
  const ends = [
    ...state.log
      .filter(({ intentId }) => intentId.startsWith(MOVE_INTENT_ID_PREFIX))
      .map(({ at }) => at),
    ...state.timeline.active
      .filter(({ intent }) => intent.id.startsWith(MOVE_INTENT_ID_PREFIX))
      .map(({ phaseEndsAt }) => phaseEndsAt),
  ]

  return ends.length > 0 ? Math.max(...ends) : undefined
}

/**
 * player の停止ごとに、GM の移動の終了時刻と演出の到着の時刻を記録する
 *
 * - 停止の頻度でのみ更新する（表示に直接使うため state で持つ）
 */
export const useMoveTimingReadout = (): UseMoveTimingReadoutReturn => {
  const gameClockStoreApi = useGameClockStoreApi()
  const timelineStoreApi = useTimelineStoreApi()
  /** 最後の停止での比較 */
  const [moveTiming, setMoveTiming] = useState<MoveTiming>()

  useHexStageEventListener(
    'HexStage-move-stop',
    useCallback(
      (event) => {
        // player 以外の停止: 対象外
        if (event.detail.actorId !== PLAYER_ACTOR_ID) return

        /** GM の移動の終了時刻 */
        const gmEndsAt = findLastMoveEnd(timelineStoreApi.getState())

        // 移動の企図が無い: 比較しない
        if (gmEndsAt === undefined) return

        setMoveTiming({ arrivedAt: gameClockStoreApi.getState().now, gmEndsAt })
      },
      [gameClockStoreApi, timelineStoreApi],
    ),
    { allowMultiple: true },
  )

  return moveTiming
}
