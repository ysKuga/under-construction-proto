import { useEffect, useRef } from 'react'
import { match } from 'ts-pattern'

import {
  ActorActionKind,
  ActorMoveKind,
} from '@/components/pages/expedition/_stores/actors/types'
import {
  faceAction,
  screenAngleToYaw,
  useBoxBotActionDispatcher,
  walkingAction,
  walkingResetAction,
} from '@/components/theater/figure/box-bot'

import {
  HexCell,
  hexDirectionToScreenAngle,
  pickInitialFacingTarget,
} from '../../../../../_lib/hex'

/** 歩行の終了時、腕・脚を規定位置(0)へ戻す(`walkingReset`)のにかける時間(ms) */
const WALKING_RESET_DURATION_MS = 200

/**
 * actor 自身の位置・今のアクションの変化を、向き・歩行へ反映する
 *
 * - 通常の移動: 前のセルから進行方向へ向く(`face`)
 * - ワープ: `pickInitialFacingTarget` で選んだ隣接マスへ向く
 * - 初期表示時は向きを調整しない（表示後に向きが切り替わって見えるため）
 * - 今のアクションが移動(`move`)で `enableWalking` の間だけ歩く。今のアクションが消えた時点で\
 *   歩行を終え、画面の到着を待たない
 * - 歩行の on 側はトグル方式のため、on 済みかを ref で追跡する
 *
 * @param eventTarget bot と共有する EventTarget
 * @param cell actor の現在セル
 * @param moveKind 直近の移動種別
 * @param currentAction 今のアクション
 * @param cols 列数
 * @param rows 行数
 * @param enableWalking 移動中に歩行モーションを再生するか
 */
export const useEffectMotionOnMove = (
  eventTarget: EventTarget,
  cell: HexCell,
  moveKind: ActorMoveKind | undefined,
  currentAction: ActorActionKind | undefined,
  cols: number,
  rows: number,
  enableWalking: boolean,
): void => {
  const { face, walking, walkingReset } = useBoxBotActionDispatcher(
    eventTarget,
    [faceAction, walkingAction, walkingResetAction],
  )
  /** 向きを反映済みのセル(初期表示時は未反映として扱わない) */
  const prevCellRef = useRef(cell)
  /** 歩行 action の on 状態 */
  const isWalkingRef = useRef(false)

  useEffect(() => {
    // 位置が変わったら、移動種別に応じて向きを変える
    const prevCell = prevCellRef.current
    /** 向きを反映済みのセルのままか */
    const isSameCell = prevCell === cell

    // 位置の変化なし（初期表示・他の値の変化での再実行）: 何もしない
    if (isSameCell) return

    prevCellRef.current = cell

    match(moveKind ?? 'move')
      // ワープ: 隣接マスへ向く
      .with('warp', () => {
        const target = pickInitialFacingTarget(cell, cols, rows)
        const screenAngle = target && hexDirectionToScreenAngle(cell, target)

        if (screenAngle !== undefined) {
          void face({ rad: screenAngleToYaw(screenAngle) })
        }
      })
      // 通常の移動: 進行方向へ向く
      .with('move', () => {
        const screenAngle = hexDirectionToScreenAngle(prevCell, cell)

        if (screenAngle !== undefined) {
          void face({ rad: screenAngleToYaw(screenAngle) })
        }
      })
      .exhaustive()
  }, [cell, cols, face, moveKind, rows])

  useEffect(() => {
    // 今のアクションが移動の間だけ歩く
    /** 歩く状態にするか */
    const shouldWalk = enableWalking && currentAction === 'move'

    // 歩行の状態が変わらない: 何もしない
    if (shouldWalk === isWalkingRef.current) return

    isWalkingRef.current = shouldWalk

    if (shouldWalk) {
      // 移動を始めた: 歩行を on にする
      void walking()
    } else {
      // 移動を終えた: 腕・脚を規定位置へ戻す
      void walkingReset(WALKING_RESET_DURATION_MS)
    }
  }, [currentAction, enableWalking, walking, walkingReset])
}
