import { useCallback } from 'react'
import { match } from 'ts-pattern'

import { useNotifications } from '@/components/ui/notifications'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { useHexStageEventListener } from '@/components/pages/expedition/_stage-components/hex-stage/_events'
import { useActorsStoreApi } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors'

import { useStageLayout } from '../../../../../_contexts/stage-layout'
import { useExpeditionEventDispatcher } from '../../../../../_events'
import { canEnterForPath } from '../../../../../_lib/can-enter-for-path'
import { classifyCellClick } from '../../../../../_lib/classify-cell-click'
import { findHexPathViaWaypoints } from '../../../../../_lib/find-hex-path-via-waypoints'
import { useWaypointFlowStoreApi } from '../../../../../_stores/waypoint-flow'
import { GRID } from '../../../../../constants'
import { AddMoveIntent } from '../index.types'

/**
 * セルのクリック（`HexStage-cell-click`）を、移動・目標設定へ振り分ける
 *
 * - クリックの分類はここに集約する。`HexStage` はクリックしたセルを発行するのみ
 * - 分類は `classifyCellClick` で行う
 * - 現在マスは `Expedition-current-cell-click` で通知する（選択肢パネルの開閉）
 * - 隣接マスは移動の企図を足す（`addMoveIntent`）
 *   - 進入不可（障害物・EN 切れ等）で足せない場合は、目標として扱う
 *   - 企図の進行中（移動中）は何もしない
 * - 直接移動できないマスは、そのマスを目標として BFS で経路を求め `PathPreviewLayer` へ表示する
 *   （自動移動は吹き出しの「実行」で開始する、issue #226）。到達不能なら通知する
 *   - 新しい目標は中継点なしで経路を求める（前の目標の中継点は引き継がない）
 *   - 提示前に `Expedition-propose-path` を発行し、listener に拒否されたら（EN 切れ等）
 *     拒否を通知するのみ（`Expedition-action-rejected`）。拒否の理由（EN 等）は
 *     ここでは扱わない（ui-jurisdiction）
 * - 経路提示中に目標セルを再クリックした場合は目標設定をキャンセルする（タッチ操作向け、
 *   ESC の代替）。キャンセルは提示ではないため `Expedition-propose-path` を発行しない
 *
 * @param addMoveIntent 隣のマスへの移動の企図を足す
 */
export const useCellClickEventListener = (
  addMoveIntent: AddMoveIntent,
): void => {
  const actorsStoreApi = useActorsStoreApi()
  const waypointFlowStoreApi = useWaypointFlowStoreApi()
  const addNotification = useNotifications((state) => state.addNotification)
  const expeditionEventDispatcher = useExpeditionEventDispatcher()
  const stageLayout = useStageLayout()

  useHexStageEventListener(
    'HexStage-cell-click',
    useCallback(
      async (event) => {
        const { cell } = event.detail
        const currentCell =
          actorsStoreApi.getState().actors[PLAYER_ACTOR_ID].cell

        const { flowState, objectiveCell } = waypointFlowStoreApi.getState()
        const kind = classifyCellClick(cell, {
          currentCell,
          flowState,
          objectiveCell,
        })

        /** cell を目標として経路を提示する（拒否・到達不能時はそれぞれ知らせる） */
        const proposeObjective = async () => {
          /** listener が経路の提示を許可したか（EN 切れ等で拒否される） */
          const proposeAllowed = await expeditionEventDispatcher[
            'Expedition-propose-path'
          ]({ cell })

          // 提示を拒否された: 拒否を通知する
          if (!proposeAllowed) {
            void expeditionEventDispatcher['Expedition-action-rejected'](
              undefined,
            )

            return
          }

          const path = findHexPathViaWaypoints(
            currentCell,
            [],
            cell,
            GRID.cols,
            GRID.rows,
            (from, to) => canEnterForPath(from, to, stageLayout),
          )

          // 到達不能: 通知し、前の目標も消す
          if (!path) {
            addNotification({
              options: { autoDismiss: true },
              title: `(${cell.q}, ${cell.r}) へは到達できません`,
              type: 'info',
            })
            waypointFlowStoreApi.getState().clear()

            return
          }

          // 到達可能: cell を目標として経路を提示する
          waypointFlowStoreApi.getState().propose(cell)
        }

        await match(kind)
          // 現在マス: 移動でも目標でもないため、クリックを通知するのみ
          .with(
            'current',
            () =>
              void expeditionEventDispatcher['Expedition-current-cell-click'](
                undefined,
              ),
          )
          .with('move', () =>
            match(addMoveIntent(cell))
              // 進入できず企図を足せない: 目標として扱う
              .with('blocked', proposeObjective)
              // 企図を足した・企図の進行中: 何もしない
              .with('added', 'busy', () => {})
              .exhaustive(),
          )
          // 目標セルの再クリック: 目標設定をキャンセルする
          .with('cancel-objective', () =>
            waypointFlowStoreApi.getState().clear(),
          )
          .with('objective', proposeObjective)
          .exhaustive()
      },
      [
        actorsStoreApi,
        addMoveIntent,
        addNotification,
        expeditionEventDispatcher,
        stageLayout,
        waypointFlowStoreApi,
      ],
    ),
  )
}
