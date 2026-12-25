import {
  HexCell,
  isHexAdjacent,
} from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'
import { Intent, OutcomeResolver } from '@/features/action-timeline/types'
import { Actor } from '@/types/theater/actor'

import { canEnterForPath } from '../../_lib/can-enter-for-path'

import { MoveAction, MoveSituation, OnEntered } from './types'

/**
 * 1 マスの移動の企図を作る
 *
 * - 結果は移動の開始時に決まる（実行の所要時間は 0）
 * - 画面の移動の間は企図を続け、同じ actor の次の企図を待たせる
 *
 * @param id 企図の識別子
 * @param actorId 移動する actor
 * @param cell 移動先のセル
 * @param moveDurationMs 1 マスの移動時間（ms）
 */
export const createMoveIntent = (
  id: Intent['id'],
  actorId: Actor['id'],
  cell: HexCell,
  moveDurationMs: number,
): Intent => ({
  action: { cell, kind: 'move' } satisfies MoveAction,
  actorId,
  id,
  phases: [
    { duration: 0, phase: 'execution' },
    { duration: moveDurationMs, phase: 'outcome' },
  ],
})

/**
 * actor が今の位置から cell へ進入できるか
 *
 * - 呼び出し時点の状況で判定する（隣接・フェーズ・EN の残量・障害物・一方通行の壁）
 *
 * @param situation 判定で読む状況
 * @param actorId 移動する actor
 * @param cell 移動先のセル
 */
export const canEnterByMove = (
  situation: MoveSituation,
  actorId: Actor['id'],
  cell: HexCell,
): boolean => {
  const { actorsStore, energyStore, gamePhaseStore, stageLayout } = situation
  /** 移動元のセル */
  const from = actorsStore.getState().actors[actorId]

  return (
    isHexAdjacent(from, cell) &&
    gamePhaseStore.getState().allows('enterCell') &&
    energyStore.getState().getEnergyInfo(actorId).current > 0 &&
    canEnterForPath(from, cell, stageLayout)
  )
}

/**
 * 移動の企図に対する結果の処理を作る
 *
 * - 結果: 進入できれば `entered`、できなければ `blocked`（元のセルに留まる）
 * - 進入できた場合、位置を更新してから `onEntered` を呼ぶ
 *
 * @param situation 判定で読み、位置を更新する状況
 * @param onEntered 進入した後の処理
 */
export const createMoveResolver = (
  situation: MoveSituation,
  onEntered: OnEntered,
): OutcomeResolver => ({
  apply: ({ action, actorId }, { isSuccess }) => {
    // 進入を拒否された: 元のセルに留まる
    if (!isSuccess) return

    const { cell } = action as MoveAction

    situation.actorsStore.getState().moveActor(actorId, cell)
    onEntered(actorId, cell)
  },
  resolve: ({ action, actorId }) =>
    canEnterByMove(situation, actorId, (action as MoveAction).cell)
      ? { isSuccess: true, kind: 'entered' }
      : { isSuccess: false, kind: 'blocked' },
})
