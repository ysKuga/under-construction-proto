'use client'

import { useCallback } from 'react'

import { useActorsStoreApi } from '@/components/pages/expedition/_stores/actors'

import {
  useHexStageEventDispatcher,
  useHexStageEventListener,
} from '../../_events'
import { isHexAdjacent } from '../../_lib/hex'
import { PLAYER_ACTOR_ID } from '../../constants'

/**
 * セルのクリックで、隣接セルなら player を移動させる
 *
 * - `HexStage-cell-click` を購読し、actors store の位置を更新して `HexStage-move-start` を発行する
 * - 現在セル・非隣接では何もしない
 * - 移動の判定を持たない `HexStage` を単体（story 等）で動かすための既定の挙動。\
 *   expedition のように独自の判定を持つ呼出し側では置かない
 * - `ActorsStoreProvider`・`HexStageEventProvider` の内側へ置く。描画はしない
 */
export const MoveOnAdjacentCellClick = () => {
  const actorsStoreApi = useActorsStoreApi()
  const hexStageEventDispatcher = useHexStageEventDispatcher()

  useHexStageEventListener(
    'HexStage-cell-click',
    useCallback(
      (event) => {
        const { actors, moveActor } = actorsStoreApi.getState()
        const { cell } = event.detail

        /** player の隣接セルか（現在セルは含まない） */
        const isAdjacent = isHexAdjacent(actors[PLAYER_ACTOR_ID].cell, cell)

        // 隣接しない: 移動しない
        if (!isAdjacent) return

        moveActor(PLAYER_ACTOR_ID, cell)
        void hexStageEventDispatcher['HexStage-move-start']({
          actorId: PLAYER_ACTOR_ID,
        })
      },
      [actorsStoreApi, hexStageEventDispatcher],
    ),
  )

  return null
}
