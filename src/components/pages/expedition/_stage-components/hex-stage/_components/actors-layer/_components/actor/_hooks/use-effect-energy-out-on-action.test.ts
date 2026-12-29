import { renderHook } from '@testing-library/react'

import { ActorActionKind } from '@/components/pages/expedition/_stores/actors/types'
import { ACTION_ENERGY_OUT } from '@/components/theater/figure/box-bot'

import { useEffectEnergyOutOnAction } from './use-effect-energy-out-on-action'

/** 今のアクションを変えて、予防姿勢の切替の発行を数える */
const renderEnergyOut = () => {
  /** bot と共有する EventTarget */
  const eventTarget = new EventTarget()
  /** 予防姿勢の切替の通知 */
  const onEnergyOut = vi.fn<(event: Event) => void>()

  eventTarget.addEventListener(ACTION_ENERGY_OUT, onEnergyOut)

  const { rerender } = renderHook(
    (props: { currentAction?: ActorActionKind }) =>
      useEffectEnergyOutOnAction(eventTarget, props.currentAction),
    { initialProps: {} },
  )

  return { onEnergyOut, rerender }
}

describe('useEffectEnergyOutOnAction', () => {
  it('今のアクションが energy-out になった時と消えた時に 1 回ずつ切り替える', () => {
    const { onEnergyOut, rerender } = renderEnergyOut()

    rerender({ currentAction: 'energy-out' })
    rerender({ currentAction: 'energy-out' })
    expect(onEnergyOut).toHaveBeenCalledTimes(1)

    rerender({})
    expect(onEnergyOut).toHaveBeenCalledTimes(2)
  })

  it('移動では切り替えない', () => {
    const { onEnergyOut, rerender } = renderEnergyOut()

    rerender({ currentAction: 'move' })
    rerender({})

    expect(onEnergyOut).not.toHaveBeenCalled()
  })
})
