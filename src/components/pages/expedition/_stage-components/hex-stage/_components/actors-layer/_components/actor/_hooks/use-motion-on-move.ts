import { useCallback, useEffect, useRef } from 'react'
import { match } from 'ts-pattern'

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
import { ActorMoveKind } from '../../../../../_stores/actors/types'

/** 到着時、腕・脚を規定位置(0)へ戻す(`walkingReset`)のにかける時間(ms) */
const WALKING_RESET_DURATION_MS = 200

type UseMotionOnMoveReturn = {
  /** 歩行を off にする(腕・脚を規定位置へ戻す)。歩行中でなければ何もしない */
  stopWalking: () => void
}

/**
 * actor 自身の位置の変化を受けて、向き・歩行を始める
 *
 * - 通常の移動: 前のセルから進行方向へ向き(`face`)、`enableWalking` なら歩行を on にする
 * - ワープ: 歩かず、`pickInitialFacingTarget` で選んだ隣接マスへ向く
 * - 初期表示時は向きを調整しない（表示後に向きが切り替わって見えるため）
 * - 歩行の on 側はトグル方式のため、on 済みかを ref で追跡する
 * - 歩行の停止は呼び出し側が到着(`transitionend`)で `stopWalking` を呼ぶ
 *
 * @param eventTarget bot と共有する EventTarget
 * @param cell actor の現在セル
 * @param moveKind 直近の移動種別
 * @param cols 列数
 * @param rows 行数
 * @param enableWalking 移動中に歩行モーションを再生するか
 */
export const useMotionOnMove = (
  eventTarget: EventTarget,
  cell: HexCell,
  moveKind: ActorMoveKind | undefined,
  cols: number,
  rows: number,
  enableWalking: boolean,
): UseMotionOnMoveReturn => {
  const { face, walking, walkingReset } = useBoxBotActionDispatcher(
    eventTarget,
    [faceAction, walkingAction, walkingResetAction],
  )
  /** 向き・歩行を反映済みのセル(初期表示時は未反映として扱わない) */
  const prevCellRef = useRef(cell)
  /** 歩行 action の on 状態 */
  const isWalkingRef = useRef(false)

  useEffect(() => {
    // 位置が変わったら、移動種別に応じて向き・歩行を始める
    const prevCell = prevCellRef.current
    /** 向き・歩行を反映済みのセルのままか */
    const isSameCell = prevCell === cell

    // 位置の変化なし（初期表示・他の値の変化での再実行）: 何もしない
    if (isSameCell) return

    prevCellRef.current = cell

    match(moveKind ?? 'move')
      // ワープ: 歩かず、隣接マスへ向く
      .with('warp', () => {
        const target = pickInitialFacingTarget(cell, cols, rows)
        const screenAngle = target && hexDirectionToScreenAngle(cell, target)

        if (screenAngle !== undefined) {
          void face({ rad: screenAngleToYaw(screenAngle) })
        }
      })
      // 通常の移動: 進行方向へ向き、歩行を on にする
      .with('move', () => {
        const screenAngle = hexDirectionToScreenAngle(prevCell, cell)

        if (screenAngle !== undefined) {
          void face({ rad: screenAngleToYaw(screenAngle) })
        }

        /** 歩行を新たに on にするか */
        const shouldStartWalking = enableWalking && !isWalkingRef.current

        // 歩行が有効で未 on: 歩行を on にする
        if (shouldStartWalking) {
          isWalkingRef.current = true
          void walking()
        }
      })
      .exhaustive()
  }, [cell, cols, enableWalking, face, moveKind, rows, walking])

  const stopWalking = useCallback(() => {
    if (!isWalkingRef.current) return

    isWalkingRef.current = false
    void walkingReset(WALKING_RESET_DURATION_MS)
  }, [walkingReset])

  return { stopWalking }
}
