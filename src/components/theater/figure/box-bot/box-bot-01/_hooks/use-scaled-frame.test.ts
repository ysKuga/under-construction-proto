import { renderHook } from '@testing-library/react'

import { useScaledFrame } from './use-scaled-frame'

const mocks = vi.hoisted(() => ({
  frame: undefined as ((state: unknown, dt: number) => void) | undefined,
}))

vi.mock('@react-three/fiber', () => ({
  useFrame: (callback: (state: unknown, dt: number) => void) => {
    mocks.frame = callback
  },
}))

test('経過時間を 0.1 秒で頭打ちにし、時間の速さを掛けて渡す', () => {
  const callback = vi.fn<(dt: number) => void>()
  renderHook(() => useScaledFrame(0.5, callback))

  mocks.frame?.(undefined, 0.04)
  expect(callback).toHaveBeenLastCalledWith(0.02)

  mocks.frame?.(undefined, 0.8)
  expect(callback).toHaveBeenLastCalledWith(0.05)
})
