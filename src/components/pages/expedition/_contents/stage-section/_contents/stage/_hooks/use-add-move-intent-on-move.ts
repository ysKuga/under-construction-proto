import { useCallback, useRef } from 'react'

import { useHexStageEventListener } from '@/components/pages/expedition/_stage-components/hex-stage/_events'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { useDisplaySettingsStore } from '../../../../../_stores/display-settings'
import { useFollowPathStoreApi } from '../../../../../_stores/follow-path'
import { useGameClockStoreApi } from '../../../../../_stores/game-clock'
import { useTimelineStoreApi } from '../../../../../_stores/timeline'
import { MOVE_INTENT_ID_PREFIX } from '../../../../../constants'

/**
 * player の自動移動の 1 マスの移動を、企図としてタイムラインへ載せる
 *
 * - `HexStage-move-start` ごとに `move` 企図を時計の現在時刻から始める
 * - 所要時間は 1 マスの移動時間（`moveDurationMs`）
 * - クリックの移動は対象外（移動の前に `useAddMoveIntent` が企図を足す）
 * - 観察用。移動・演出の挙動は変えない（移動の終了は従来どおり `HexStage-move-stop`）
 */
export const useAddMoveIntentOnMove = (): void => {
  /** 1 マスの移動時間（ms） */
  const moveDurationMs = useDisplaySettingsStore(
    (state) => state.moveDurationMs,
  )
  const followPathStoreApi = useFollowPathStoreApi()
  const gameClockStoreApi = useGameClockStoreApi()
  const timelineStoreApi = useTimelineStoreApi()
  /** 追加した移動の企図の数（企図の識別子に使う） */
  const countRef = useRef(0)

  useHexStageEventListener(
    'HexStage-move-start',
    useCallback(
      (event) => {
        /** player の自動移動か */
        const isPlayerFollowing =
          event.detail.actorId === PLAYER_ACTOR_ID &&
          followPathStoreApi.getState().isFollowing()

        // player 以外、またはクリックの移動: 載せない
        if (!isPlayerFollowing) return

        countRef.current += 1
        timelineStoreApi.getState().add(
          {
            actorId: PLAYER_ACTOR_ID,
            id: `${MOVE_INTENT_ID_PREFIX}${countRef.current}`,
            phases: [{ duration: moveDurationMs, phase: 'execution' }],
          },
          gameClockStoreApi.getState().now,
        )
      },
      [followPathStoreApi, gameClockStoreApi, moveDurationMs, timelineStoreApi],
    ),
    { allowMultiple: true },
  )
}
