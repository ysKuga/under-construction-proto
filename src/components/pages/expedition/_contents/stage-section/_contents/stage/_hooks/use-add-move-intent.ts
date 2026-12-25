import { useCallback, useRef } from 'react'

import { HexCell } from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { canEnterByMove, createMoveIntent } from '../../../../../_outcomes/move'
import { MoveSituation } from '../../../../../_outcomes/move/types'
import { useDisplaySettingsStore } from '../../../../../_stores/display-settings'
import { useGameClockStoreApi } from '../../../../../_stores/game-clock'
import { useTimelineStoreApi } from '../../../../../_stores/timeline'
import { MOVE_INTENT_ID_PREFIX } from '../../../../../constants'
import { AddMoveIntent } from '../index.types'

/**
 * player の隣のマスへの移動の企図を足す関数を返す
 *
 * - 決断の段階の判定を行う。企図の進行中（移動中）・進入できない場合は企図を足さない
 * - 位置の更新は、GM が結果の処理で行う（`useEffectRegisterMoveResolver`）
 *
 * @param moveSituation 進入の判定で読む状況
 */
export const useAddMoveIntent = (
  moveSituation: MoveSituation,
): AddMoveIntent => {
  /** 1 マスの移動時間（ms） */
  const moveDurationMs = useDisplaySettingsStore(
    (state) => state.moveDurationMs,
  )
  const gameClockStoreApi = useGameClockStoreApi()
  const timelineStoreApi = useTimelineStoreApi()
  /** 足した企図の数（企図の識別子に使う） */
  const countRef = useRef(0)

  return useCallback(
    (cell: HexCell) => {
      const { add, timeline } = timelineStoreApi.getState()
      /** player の企図が進行中か */
      const isBusy = timeline.active.some(
        ({ intent }) => intent.actorId === PLAYER_ACTOR_ID,
      )

      // 企図の進行中: 終わるまで次の移動を受け付けない
      if (isBusy) return 'busy'

      /** cell へ進入できるか */
      const canEnter = canEnterByMove(moveSituation, PLAYER_ACTOR_ID, cell)

      // 進入できない: 企図を足さない
      if (!canEnter) return 'blocked'

      countRef.current += 1
      add(
        createMoveIntent(
          `${MOVE_INTENT_ID_PREFIX}click-${countRef.current}`,
          PLAYER_ACTOR_ID,
          cell,
          moveDurationMs,
        ),
        gameClockStoreApi.getState().now,
      )

      return 'added'
    },
    [gameClockStoreApi, moveDurationMs, moveSituation, timelineStoreApi],
  )
}
