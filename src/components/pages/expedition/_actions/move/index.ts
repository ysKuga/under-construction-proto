import {
  HexCell,
  isHexAdjacent,
} from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'
import { Intent, OutcomeResolver } from '@/features/action-timeline/types'
import { Actor } from '@/types/theater/actor'

import { canEnterForPath } from '../../_lib/can-enter-for-path'

import {
  MoveAction,
  MoveSituation,
  OnEntered,
  OnPathEnded,
  OnStopped,
} from './types'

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
 * 経路に沿った移動の企図の並びを作る
 *
 * - 順に足すと、前のマスの企図の終了で次のマスの企図が始まる
 *
 * @param id 経路の識別子（各マスの企図の識別子の接頭辞にする）
 * @param actorId 移動する actor
 * @param path 通るセル（今の位置を含まない、隣接セルの連なり）
 * @param moveDurationMs 1 マスの移動時間（ms）
 */
export const createPathMoveIntents = (
  id: string,
  actorId: Actor['id'],
  path: HexCell[],
  moveDurationMs: number,
): Intent[] =>
  path.map((cell, index) => ({
    ...createMoveIntent(`${id}-${index + 1}`, actorId, cell, moveDurationMs),
    action: {
      cell,
      isPathEnd: index === path.length - 1,
      kind: 'move',
    } satisfies MoveAction,
  }))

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
  const from = actorsStore.getState().actors[actorId].cell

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
 *   - `blocked` は画面の移動がないため、移動時間を待たずに企図を終える
 * - 進入できた場合、位置を更新してから `onEntered` を呼ぶ
 * - 移動している間、actor の今のアクションを `move` にする。移動の終了・進入の拒否で消す
 *   （経路の途中のマスでは消さない）
 * - 今のアクションを消した後に `onStopped` を呼ぶ
 * - 経路の途中で進入できなかった時と、経路の最後の移動が完了した時に `onPathEnded` を呼ぶ（`onStopped` の後）
 *
 * @param situation 判定で読み、位置・今のアクションを更新する状況
 * @param onEntered 進入した後の処理
 * @param onPathEnded 経路に沿った移動が終わった時の処理（省略可）
 * @param onStopped 移動が止まった時の処理（省略可）
 */
export const createMoveResolver = (
  situation: MoveSituation,
  onEntered: OnEntered,
  onPathEnded?: OnPathEnded,
  onStopped?: OnStopped,
): OutcomeResolver => ({
  apply: ({ action, actorId }, { isSuccess }) => {
    const { cell, isPathEnd } = action as MoveAction
    /** 経路に沿った移動か */
    const isPathMove = isPathEnd !== undefined
    const { moveActor, setCurrentAction } = situation.actorsStore.getState()

    // 進入を拒否された: 元のセルに留まり、今のアクションを消す
    if (!isSuccess) {
      setCurrentAction(actorId, undefined)
      onStopped?.(actorId)

      // 経路に沿った移動だった: 経路の終了を伝える
      if (isPathMove) onPathEnded?.(actorId, cell)

      return
    }

    setCurrentAction(actorId, 'move')
    moveActor(actorId, cell)
    onEntered(actorId, cell)
  },
  complete: ({ action, actorId }, outcome) => {
    const { isPathEnd } = action as MoveAction
    /** 進入して移動を終えたか（経路の途中のマスは、次のマスへ続くため含まない） */
    const isMoveFinished = outcome?.isSuccess === true && isPathEnd !== false

    // 移動が続く・進入を拒否された（今のアクションは消し済み）: 何もしない
    if (!isMoveFinished) return

    situation.actorsStore.getState().setCurrentAction(actorId, undefined)
    onStopped?.(actorId)

    // 経路の最後のマスへの移動を終えた: 経路の終了を伝える
    if (isPathEnd) onPathEnded?.(actorId)
  },
  resolve: ({ action, actorId }) =>
    canEnterByMove(situation, actorId, (action as MoveAction).cell)
      ? { isSuccess: true, kind: 'entered' }
      : { endsIntent: true, isSuccess: false, kind: 'blocked' },
})
