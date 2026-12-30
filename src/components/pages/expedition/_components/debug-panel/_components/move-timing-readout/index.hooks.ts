import { useCallback, useState } from 'react'

import { useHexStageEventListener } from '@/components/pages/expedition/_stage-components/hex-stage/_events'
import { HexCell } from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'
import { useActorsStoreApi } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { TimelineStoreState } from '@/features/action-timeline/types'

import { MoveAction } from '../../../../_actions/move/types'
import { isSameCell } from '../../../../_lib/is-same-cell'
import { useGameClockStoreApi } from '../../../../_stores/game-clock'
import { useTimelineStoreApi } from '../../../../_stores/timeline'
import { MOVE_INTENT_ID_PREFIX } from '../../../../constants'

import { MoveTiming, UseMoveTimingReadoutReturn } from './index.types'

/**
 * player の到達したマスへの移動の企図の終了時刻。無ければ `undefined`
 *
 * - 到達が次のマスの企図の終了より遅れると、後のマスの終了時刻になりうる\
 *   （記録がマスを持たず、最後に終えた移動とみなすため）
 */
const findMoveEnd = ({ log, timeline }: TimelineStoreState, cell: HexCell) => {
  /** 到達したマスへの、まだ終えていない移動の企図 */
  const activeMove = timeline.active.find(
    ({ intent }) =>
      intent.actorId === PLAYER_ACTOR_ID &&
      intent.action?.kind === 'move' &&
      isSameCell((intent.action as MoveAction).cell, cell),
  )

  // 到達が企図の終了より先: 終わる予定の時刻を返す
  if (activeMove) return activeMove.phaseEndsAt

  // 到達が企図の終了より後: 最後に終えた移動の企図の終了時刻を返す
  // （記録はアクションを持たないため、識別子の接頭辞で見分ける）
  return log.findLast(
    ({ edge, intentId, phase }) =>
      edge === 'end' &&
      phase === 'outcome' &&
      intentId.startsWith(MOVE_INTENT_ID_PREFIX),
  )?.at
}

/**
 * player がマスへ到達するごとに、GM の移動の終了時刻と到達の時刻を記録する
 *
 * - ワープでの到達は対象外
 * - 到達の頻度でのみ更新する（表示に直接使うため state で持つ）
 */
export const useMoveTimingReadout = (): UseMoveTimingReadoutReturn => {
  const actorsStoreApi = useActorsStoreApi()
  const gameClockStoreApi = useGameClockStoreApi()
  const timelineStoreApi = useTimelineStoreApi()
  /** 最後の到達での比較 */
  const [moveTiming, setMoveTiming] = useState<MoveTiming>()

  useHexStageEventListener(
    'HexStage-cell-reach',
    useCallback(
      (event) => {
        const { actorId, cell } = event.detail
        /** player の通常の移動による到達か */
        const isPlayerMove =
          actorId === PLAYER_ACTOR_ID &&
          actorsStoreApi.getState().actors[actorId].moveKind === 'move'

        // player 以外の到達・ワープでの到達・初期表示: 対象外
        if (!isPlayerMove) return

        /** GM の移動の終了時刻 */
        const gmEndsAt = findMoveEnd(timelineStoreApi.getState(), cell)

        // 移動の企図が無い: 比較しない
        if (gmEndsAt === undefined) return

        setMoveTiming({ arrivedAt: gameClockStoreApi.getState().now, gmEndsAt })
      },
      [actorsStoreApi, gameClockStoreApi, timelineStoreApi],
    ),
    { allowMultiple: true },
  )

  return moveTiming
}
