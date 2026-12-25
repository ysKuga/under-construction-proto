import { useEffect } from 'react'

import { useHexStageEventDispatcher } from '@/components/pages/expedition/_stage-components/hex-stage/_events'

import { createMoveResolver } from '../../../../../_outcomes/move'
import { MoveSituation } from '../../../../../_outcomes/move/types'
import { useTimelineStoreApi } from '../../../../../_stores/timeline'
import { UseStageReturn } from '../index.types'

/**
 * 移動の企図に対する結果の処理を GM へ登録する
 *
 * - 進入した後は、`HexStage` の移動と同じ順で `HexStage-move-start` の発行・`handleCellChange` を行う
 *
 * @param moveSituation 進入の判定で読む状況
 * @param handleCellChange 現在地セル変更時の処理
 */
export const useEffectRegisterMoveResolver = (
  moveSituation: MoveSituation,
  handleCellChange: UseStageReturn['handleCellChange'],
): void => {
  const hexStageEventDispatcher = useHexStageEventDispatcher()
  const timelineStoreApi = useTimelineStoreApi()

  // 結果の処理を登録し、unmount で外す
  useEffect(
    () =>
      timelineStoreApi.getState().registerResolver(
        'move',
        createMoveResolver(moveSituation, (actorId, cell) => {
          void hexStageEventDispatcher['HexStage-move-start']({ actorId })
          handleCellChange(cell)
        }),
      ),
    [
      handleCellChange,
      hexStageEventDispatcher,
      moveSituation,
      timelineStoreApi,
    ],
  )
}
