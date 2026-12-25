import { useEffect } from 'react'

import { useHexStageEventDispatcher } from '@/components/pages/expedition/_stage-components/hex-stage/_events'

import { createMoveResolver } from '../../../../../_actions/move'
import { MoveSituation } from '../../../../../_actions/move/types'
import { useTimelineStoreApi } from '../../../../../_stores/timeline'
import { HandleFollowPathEnd, UseStageReturn } from '../index.types'

/**
 * 移動の企図に対する結果の処理を GM へ登録する
 *
 * - 進入した後は、`HexStage` の移動と同じ順で `HexStage-move-start` の発行・`handleCellChange` を行う
 * - 経路に沿った自動移動が終わったら `handleFollowPathEnd` を行う
 *   - 途中で止まった場合は `HexStage-move-stop` も発行する\
 *     （画面の到着が先なら、次の移動が控えているとみなされ `HexStage` が発行しないため）
 *   - 画面の到着が後なら `HexStage` も発行し、2 回になる
 *
 * @param moveSituation 進入の判定で読む状況
 * @param handleCellChange 現在地セル変更時の処理
 * @param handleFollowPathEnd 自動移動の終了時の処理
 */
export const useEffectRegisterMoveResolver = (
  moveSituation: MoveSituation,
  handleCellChange: UseStageReturn['handleCellChange'],
  handleFollowPathEnd: HandleFollowPathEnd,
): void => {
  const hexStageEventDispatcher = useHexStageEventDispatcher()
  const timelineStoreApi = useTimelineStoreApi()

  // 結果の処理を登録し、unmount で外す
  useEffect(
    () =>
      timelineStoreApi.getState().registerResolver(
        'move',
        createMoveResolver(
          moveSituation,
          (actorId, cell) => {
            void hexStageEventDispatcher['HexStage-move-start']({ actorId })
            handleCellChange(cell)
          },
          (actorId, blockedCell) => {
            // 途中で止まった: 停止を知らせる
            if (blockedCell) {
              void hexStageEventDispatcher['HexStage-move-stop']({ actorId })
            }

            handleFollowPathEnd(blockedCell)
          },
        ),
      ),
    [
      handleCellChange,
      handleFollowPathEnd,
      hexStageEventDispatcher,
      moveSituation,
      timelineStoreApi,
    ],
  )
}
