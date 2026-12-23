import { useCallback, useRef } from 'react'

import { useHexStageEventListener } from '@/components/pages/expedition/_stage-components/hex-stage/_events'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { useDisplaySettingsStore } from '../../../../../_stores/display-settings'
import { useGameClockStoreApi } from '../../../../../_stores/game-clock'
import { useTimelineStoreApi } from '../../../../../_stores/timeline'
import { MOVE_INTENT_ID_PREFIX } from '../../../../../constants'

/**
 * player の 1 マスの移動を、企図としてタイムラインへ載せる
 *
 * - `HexStage-move-start` ごとに `move` 企図を時計の現在時刻から始める
 * - 所要時間は 1 マスの移動時間（`moveDurationMs`）
 * - 企図の終了で 1 マスの移動が終わる（`useEffectEndMoveOnMoveIntentEnd` が actor の移動中の項目を外す）
 */
export const useAddMoveIntentOnMove = (): void => {
  /** 1 マスの移動時間（ms） */
  const moveDurationMs = useDisplaySettingsStore(
    (state) => state.moveDurationMs,
  )
  const gameClockStoreApi = useGameClockStoreApi()
  const timelineStoreApi = useTimelineStoreApi()
  /** 追加した移動の企図の数（企図の識別子に使う） */
  const countRef = useRef(0)

  useHexStageEventListener(
    'HexStage-move-start',
    useCallback(
      (event) => {
        if (event.detail.actorId !== PLAYER_ACTOR_ID) return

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
      [gameClockStoreApi, moveDurationMs, timelineStoreApi],
    ),
    { allowMultiple: true },
  )
}
