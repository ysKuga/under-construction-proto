import { useCallback } from 'react'

import { useHexStageHandleRef } from '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle'

import { useStageLayout } from '../../../../../_contexts/stage-layout'
import { useCanReset } from '../../../../../_hooks/use-can-reset'
import { useFogStoreApi } from '../../../../../_stores/fog'
import { useGamePhaseStoreApi } from '../../../../../_stores/game-phase'
import { useWaypointFlowStoreApi } from '../../../../../_stores/waypoint-flow'

/**
 * player をゴールへ瞬間移動させ、ゴールの演出を始める関数を返す
 *
 * - 停止中（移動中・補給中・演出の最中でない）で、`playing` の時のみ行う
 * - `clearing` へ進めてから移す。演出は通常のゴールと同じく、ゴールセルへの到達で始まる
 * - デバッグ用の直接操作のため、企図・event を通さない。EN の消費・手数の履歴への記録も行わない
 */
export const useWarpToGoal = () => {
  const canReset = useCanReset()
  const fogStoreApi = useFogStoreApi()
  const gamePhaseStoreApi = useGamePhaseStoreApi()
  const hexStageHandleRef = useHexStageHandleRef()
  const { goal } = useStageLayout()
  const waypointFlowStoreApi = useWaypointFlowStoreApi()

  return useCallback(() => {
    /** 停止中で、まだゴールしていないか */
    const isWarpable =
      canReset() && gamePhaseStoreApi.getState().phase === 'playing'

    // 移動・演出の最中、またはゴール済み: 何もしない
    if (!isWarpable) return

    waypointFlowStoreApi.getState().clear()
    fogStoreApi.getState().markVisited(goal)
    gamePhaseStoreApi.getState().reachGoal()
    hexStageHandleRef.current?.warp(goal)
  }, [
    canReset,
    fogStoreApi,
    gamePhaseStoreApi,
    goal,
    hexStageHandleRef,
    waypointFlowStoreApi,
  ])
}
