import { useCallback, useRef } from 'react'

import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { isActorBusy } from '@/features/action-timeline'

import { createPathMoveIntents } from '../../../_actions/move'
import { useExpeditionEventDispatcher } from '../../../_events'
import { usePreviewPath } from '../../../_hooks/use-preview-path'
import { useDisplaySettingsStore } from '../../../_stores/display-settings'
import { useFollowPathStoreApi } from '../../../_stores/follow-path'
import { useGameClockStoreApi } from '../../../_stores/game-clock'
import { useMoveHistoryStoreApi } from '../../../_stores/move-history'
import { useTimelineStoreApi } from '../../../_stores/timeline'
import { useWaypointFlowStoreApi } from '../../../_stores/waypoint-flow'
import { MOVE_INTENT_ID_PREFIX } from '../../../constants'

/**
 * 「実行」の選択時の処理。表示中の経路に沿って自動移動を開始する
 *
 * - 経路の各マスへの移動を、企図の並びとしてタイムラインへ足す。進行・途中停止は GM が行う
 * - 1 マスの移動時間は、開始した時点の設定で固定する
 * - 中継点フローは終了する（`objectiveCell`/`waypoints` は最初の 1 マス移動時に
 *   stage content の `handleCellChange` がクリアする）
 * - 経路は follow-path store へ固定し、自動移動中はその残りをプレビューする
 * - 自動移動中は `HexStage` を非対話化し、クリックによる割込みを防ぐ
 * - 開始前に `Expedition-execute-path` を発行し、listener に拒否されたら（EN 切れ等）
 *   開始しない。経路提示後に EN が切れた場合の対策
 * - player の企図の進行中（移動・復帰の演出）は開始しない。経路の提示は残し、終わった後に実行できる
 * - 開始した経路を 1 手として手数の履歴へ記録する
 */
export const useExecutePath = (): (() => Promise<void>) => {
  /** 表示中の経路 */
  const previewPath = usePreviewPath()
  /** 1 マスの移動時間（ms） */
  const moveDurationMs = useDisplaySettingsStore(
    (state) => state.moveDurationMs,
  )
  /** 実行の可否を問う event（`Expedition-execute-path`）の発行に使う */
  const expeditionEventDispatcher = useExpeditionEventDispatcher()
  /** 自動移動の経路の store（経路の固定に使う） */
  const followPathStoreApi = useFollowPathStoreApi()
  const gameClockStoreApi = useGameClockStoreApi()
  const timelineStoreApi = useTimelineStoreApi()
  /** 手数の履歴の store（実行した経路の記録に使う） */
  const moveHistoryStoreApi = useMoveHistoryStoreApi()
  /** 中継点フローの store（フローの終了に使う） */
  const waypointFlowStoreApi = useWaypointFlowStoreApi()
  /** 実行した経路の数（企図の識別子に使う） */
  const countRef = useRef(0)

  return useCallback(async () => {
    /** 表示中の経路があるか */
    const hasPath = previewPath.length > 0

    // 経路なし: 何もしない
    if (!hasPath) return

    /** listener が実行を許可したか（EN 切れ等で拒否される） */
    const executeAllowed = await expeditionEventDispatcher[
      'Expedition-execute-path'
    ]({ path: previewPath })

    // 実行を拒否された: 開始しない
    if (!executeAllowed) {
      return
    }

    // 企図の進行中: 終わるまで開始しない（隣のマスのクリックと揃える）
    if (isActorBusy(timelineStoreApi.getState().timeline, PLAYER_ACTOR_ID)) {
      return
    }

    waypointFlowStoreApi.getState().setFlowState('idle')
    followPathStoreApi.getState().start(previewPath)
    countRef.current += 1
    createPathMoveIntents(
      `${MOVE_INTENT_ID_PREFIX}path-${countRef.current}`,
      PLAYER_ACTOR_ID,
      previewPath,
      moveDurationMs,
    ).forEach((intent) =>
      timelineStoreApi.getState().add(intent, gameClockStoreApi.getState().now),
    )
    moveHistoryStoreApi.getState().record({ kind: 'move', path: previewPath })
  }, [
    expeditionEventDispatcher,
    followPathStoreApi,
    gameClockStoreApi,
    moveDurationMs,
    moveHistoryStoreApi,
    previewPath,
    timelineStoreApi,
    waypointFlowStoreApi,
  ])
}
