import { renderHook } from '@testing-library/react'

import {
  ActorActionKind,
  ActorMoveKind,
} from '@/components/pages/expedition/_stores/actors/types'
import {
  ACTION_FACE,
  ACTION_WALKING,
  ACTION_WALKING_RESET,
} from '@/components/theater/figure/box-bot'

import { HexCell } from '../../../../../_lib/hex'

import { useEffectMotionOnMove } from './use-effect-motion-on-move'

type MotionProps = {
  /** 現在セル */
  cell: HexCell
  /** 今のアクション */
  currentAction?: ActorActionKind
  /** 直近の移動種別 */
  moveKind?: ActorMoveKind
}

const renderMotion = (enableWalking = true) => {
  const eventTarget = new EventTarget()
  const onFace = vi.fn<(event: Event) => void>()
  const onWalking = vi.fn<(event: Event) => void>()
  const onWalkingReset = vi.fn<(event: Event) => void>()

  eventTarget.addEventListener(ACTION_FACE, onFace)
  eventTarget.addEventListener(ACTION_WALKING, onWalking)
  eventTarget.addEventListener(ACTION_WALKING_RESET, onWalkingReset)

  const { rerender } = renderHook(
    (props: MotionProps) =>
      useEffectMotionOnMove(
        eventTarget,
        props.cell,
        props.moveKind,
        props.currentAction,
        5,
        5,
        enableWalking,
      ),
    { initialProps: { cell: { q: 1, r: 1 } } as MotionProps },
  )

  return { onFace, onWalking, onWalkingReset, rerender }
}

describe('useEffectMotionOnMove', () => {
  it('初期表示では向き・歩行を変えない', () => {
    const { onFace, onWalking } = renderMotion()

    expect(onFace).not.toHaveBeenCalled()
    expect(onWalking).not.toHaveBeenCalled()
  })

  it('通常の移動で向きを変え、今のアクションが移動の間は歩行を続ける', () => {
    const { onFace, onWalking, onWalkingReset, rerender } = renderMotion()

    rerender({ cell: { q: 2, r: 1 }, currentAction: 'move', moveKind: 'move' })
    rerender({ cell: { q: 3, r: 1 }, currentAction: 'move', moveKind: 'move' })

    expect(onFace).toHaveBeenCalledTimes(2)
    expect(onWalking).toHaveBeenCalledTimes(1)
    expect(onWalkingReset).not.toHaveBeenCalled()
  })

  it('今のアクションが消えたら歩行を 1 回だけ終える', () => {
    const { onWalkingReset, rerender } = renderMotion()
    /** 移動先のセル */
    const cell = { q: 2, r: 1 }

    rerender({ cell, currentAction: 'move', moveKind: 'move' })
    rerender({ cell, moveKind: 'move' })
    rerender({ cell, moveKind: 'move' })

    expect(onWalkingReset).toHaveBeenCalledTimes(1)
  })

  it('enableWalking が false なら向きのみ変える', () => {
    const { onFace, onWalking, rerender } = renderMotion(false)

    rerender({ cell: { q: 2, r: 1 }, currentAction: 'move', moveKind: 'move' })

    expect(onFace).toHaveBeenCalledTimes(1)
    expect(onWalking).not.toHaveBeenCalled()
  })

  it('ワープでは歩かずに向きを変える', () => {
    const { onFace, onWalking, rerender } = renderMotion()

    rerender({ cell: { q: 0, r: 0 }, moveKind: 'warp' })

    expect(onFace).toHaveBeenCalledTimes(1)
    expect(onWalking).not.toHaveBeenCalled()
  })
})
