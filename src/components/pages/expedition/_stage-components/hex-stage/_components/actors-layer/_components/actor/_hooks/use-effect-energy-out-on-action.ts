import { useEffect, useRef } from 'react'

import { ActorActionKind } from '@/components/pages/expedition/_stores/actors/types'
import {
  energyOutAction,
  useBoxBotActionDispatcher,
} from '@/components/theater/figure/box-bot'

/**
 * actor の今のアクションを、EN 切れの予防姿勢へ反映する
 *
 * - 今のアクションが `energy-out` の間だけ予防姿勢をとる
 * - bot の action はトグル方式のため、とっているかを ref で追跡する
 *
 * @param eventTarget bot と共有する EventTarget
 * @param currentAction 今のアクション
 */
export const useEffectEnergyOutOnAction = (
  eventTarget: EventTarget,
  currentAction: ActorActionKind | undefined,
): void => {
  const { energyOut } = useBoxBotActionDispatcher(eventTarget, [
    energyOutAction,
  ])
  /** 予防姿勢をとっているか */
  const isEnergyOutRef = useRef(false)

  useEffect(() => {
    // 今のアクションが EN 切れの間だけ予防姿勢をとる
    /** 予防姿勢をとる状態にするか */
    const shouldEnergyOut = currentAction === 'energy-out'

    // 姿勢が変わらない: 何もしない
    if (shouldEnergyOut === isEnergyOutRef.current) return

    isEnergyOutRef.current = shouldEnergyOut
    void energyOut()
  }, [currentAction, energyOut])
}
