import { useCallback } from 'react'

import { useHexStageEventListener } from '@/components/pages/expedition/_stage-components/hex-stage/_events'
import { Actor } from '@/types/theater/actor'

import { useFollowPathStoreApi } from '../_stores/follow-path'

/**
 * actor がセル中心に到達したら、自動移動の進行を記録する
 *
 * - `HexStage-cell-reach` を購読し、follow-path store の `advance` を呼ぶ。経路
 *   プレビューの点が、bot がそのマスの中心に着いた時点で消えるようにするため
 * - 進入開始時（`HexStage-move-start`）に数えると、移動を始めた時点で点が消えてしまう
 * - 自動移動中でなければ `advance` は何もしない（マウント時・停止時の到達通知は無視される）
 *
 * @param actorId 対象 actor
 */
export const useAdvanceFollowPathOnCellReach = (actorId: Actor['id']) => {
  const followPathStoreApi = useFollowPathStoreApi()

  useHexStageEventListener(
    'HexStage-cell-reach',
    useCallback(
      (event) => {
        if (event.detail.actorId !== actorId) return

        followPathStoreApi.getState().advance()
      },
      [actorId, followPathStoreApi],
    ),
    // 経路プレビュー（進行の記録）・移動可能マスの表示が同じイベントを購読するため
    { allowMultiple: true },
  )
}
