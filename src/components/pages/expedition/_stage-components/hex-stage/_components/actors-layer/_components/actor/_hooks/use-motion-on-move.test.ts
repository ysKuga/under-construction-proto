import { act, renderHook } from '@testing-library/react'

import {
  ACTION_FACE,
  ACTION_WALKING,
  ACTION_WALKING_RESET,
} from '@/components/theater/figure/box-bot'

import { HexCell } from '../../../../../_lib/hex'
import { ActorMoveKind } from '../../../../../_stores/actors/types'

import { useMotionOnMove } from './use-motion-on-move'

type MotionProps = {
  /** 現在セル */
  cell: HexCell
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

  const { rerender, result } = renderHook(
    (props: MotionProps) =>
      useMotionOnMove(
        eventTarget,
        props.cell,
        props.moveKind,
        5,
        5,
        enableWalking,
      ),
    { initialProps: { cell: { q: 1, r: 1 } } as MotionProps },
  )

  return { onFace, onWalking, onWalkingReset, rerender, result }
}

describe('useMotionOnMove', () => {
  it('初期表示では向き・歩行を変えない', () => {
    const { onFace, onWalking } = renderMotion()

    expect(onFace).not.toHaveBeenCalled()
    expect(onWalking).not.toHaveBeenCalled()
  })

  it('通常の移動で向きを変え、歩行を 1 回だけ on にする', () => {
    const { onFace, onWalking, rerender } = renderMotion()

    rerender({ cell: { q: 2, r: 1 }, moveKind: 'move' })
    rerender({ cell: { q: 3, r: 1 }, moveKind: 'move' })

    expect(onFace).toHaveBeenCalledTimes(2)
    expect(onWalking).toHaveBeenCalledTimes(1)
  })

  it('enableWalking が false なら向きのみ変える', () => {
    const { onFace, onWalking, rerender } = renderMotion(false)

    rerender({ cell: { q: 2, r: 1 }, moveKind: 'move' })

    expect(onFace).toHaveBeenCalledTimes(1)
    expect(onWalking).not.toHaveBeenCalled()
  })

  it('ワープでは歩かずに向きを変える', () => {
    const { onFace, onWalking, rerender } = renderMotion()

    rerender({ cell: { q: 0, r: 0 }, moveKind: 'warp' })

    expect(onFace).toHaveBeenCalledTimes(1)
    expect(onWalking).not.toHaveBeenCalled()
  })

  it('stopWalking は歩行中のときのみ walkingReset を送る', () => {
    const { onWalkingReset, rerender, result } = renderMotion()

    act(() => result.current.stopWalking())
    expect(onWalkingReset).not.toHaveBeenCalled()

    rerender({ cell: { q: 2, r: 1 }, moveKind: 'move' })
    act(() => result.current.stopWalking())
    act(() => result.current.stopWalking())

    expect(onWalkingReset).toHaveBeenCalledTimes(1)
  })
})
