'use client'

import { DEBUG_CONTROL_CLASS_NAME } from '../../index.constants'

import { useWarpToGoal } from './_hooks/use-warp-to-goal'

/** player をゴールへ瞬間移動させ、ゴールの演出を実行するボタン */
export const GoalButton = () => {
  /** player をゴールへ瞬間移動させ、ゴールの演出を始める */
  const warpToGoal = useWarpToGoal()

  return (
    <button
      className={DEBUG_CONTROL_CLASS_NAME}
      onClick={warpToGoal}
      type="button"
    >
      ゴール
    </button>
  )
}
