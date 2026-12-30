import { renderHook } from '@testing-library/react'

import {
  ACTION_ARM_TOGGLE,
  ARM_TOGGLE_DEFAULTS,
  type ArmToggleOverride,
} from './config'
import { useArmToggle } from './use-arm-toggle'

const mocks = vi.hoisted(() => ({
  frame: undefined as ((dt: number) => void) | undefined,
}))

vi.mock('../../_hooks/use-scaled-frame', () => ({
  useScaledFrame: (_timeScale: number, callback: (dt: number) => void) => {
    mocks.frame = callback
  },
}))

const setup = () => {
  const eventTarget = new EventTarget()
  const applyArmLift = vi.fn<(lift: { left: number; right: number }) => void>()

  renderHook(() =>
    useArmToggle({
      applyArmLift,
      config: ARM_TOGGLE_DEFAULTS,
      eventTarget,
      interactive: true,
      timeScale: 1,
    }),
  )

  return {
    /** 時間（秒）を進め、右腕の角度を返す */
    advance: (dt: number) => {
      mocks.frame?.(dt)

      return applyArmLift.mock.lastCall?.[0].right ?? 0
    },
    /** armToggle の event を発行する */
    toggle: (detail?: ArmToggleOverride) =>
      eventTarget.dispatchEvent(new CustomEvent(ACTION_ARM_TOGGLE, { detail })),
  }
}

describe('useArmToggle', () => {
  it('isUp を省略すると反転する', () => {
    const { advance, toggle } = setup()

    toggle()
    expect(advance(10)).toBeCloseTo(ARM_TOGGLE_DEFAULTS.upDelta)

    toggle()
    expect(advance(10)).toBeCloseTo(0)
  })

  it('isUp を指定すると、今の状態によらずその向きにする', () => {
    const { advance, toggle } = setup()

    toggle({ isUp: false })
    expect(advance(10)).toBe(0)

    toggle({ isUp: true })
    toggle({ isUp: true })
    expect(advance(10)).toBeCloseTo(ARM_TOGGLE_DEFAULTS.upDelta)
  })

  it('approachRate は指定した回のみ効く', () => {
    const { advance, toggle } = setup()

    toggle({ approachRate: 1, isUp: true })
    expect(advance(0.1)).toBeCloseTo(
      ARM_TOGGLE_DEFAULTS.upDelta * (1 - Math.exp(-0.1)),
    )

    toggle({ isUp: false })
    advance(10)
    toggle({ isUp: true })
    expect(advance(0.1)).toBeCloseTo(
      ARM_TOGGLE_DEFAULTS.upDelta * (1 - Math.exp(-0.9)),
    )
  })
})
