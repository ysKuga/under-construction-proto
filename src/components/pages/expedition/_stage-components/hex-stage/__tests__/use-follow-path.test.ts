import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { useFollowPath } from '../_hooks/use-follow-path'
import { HexCell } from '../_lib/hex'

const PATH: HexCell[] = [
  { q: 0, r: 1 },
  { q: 0, r: 2 },
  { q: 0, r: 3 },
]

describe('useFollowPath', () => {
  it('移動の終了ごとに経路を 1 マスずつ進み、最終セルの移動の終了で終了する', () => {
    const tryMove = vi.fn<(cell: HexCell) => boolean>(() => true)
    const onEnd = vi.fn<(blockedCell?: HexCell) => void>()
    const { result } = renderHook(() => useFollowPath(tryMove, onEnd))

    act(() => result.current.followPath(PATH))
    expect(tryMove).toHaveBeenCalledTimes(1)

    expect(result.current.notifyMoveEnd()).toBe(true)
    expect(result.current.notifyMoveEnd()).toBe(true)
    expect(tryMove.mock.calls.map(([cell]) => cell)).toEqual(PATH)
    expect(onEnd).not.toHaveBeenCalled()

    expect(result.current.notifyMoveEnd()).toBe(true)
    expect(onEnd).toHaveBeenCalledWith()

    // 終了後の通知: 自動移動中でないため false
    expect(result.current.notifyMoveEnd()).toBe(false)
    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it('進入不可のセルでその場で停止し、そのセルを onEnd へ渡す', () => {
    const tryMove = vi.fn<(cell: HexCell) => boolean>((cell) => cell.r !== 2)
    const onEnd = vi.fn<(blockedCell?: HexCell) => void>()
    const { result } = renderHook(() => useFollowPath(tryMove, onEnd))

    act(() => result.current.followPath(PATH))
    expect(result.current.notifyMoveEnd()).toBe(true)

    expect(tryMove).toHaveBeenCalledTimes(2)
    expect(onEnd).toHaveBeenCalledWith({ q: 0, r: 2 })
    expect(result.current.notifyMoveEnd()).toBe(false)
  })

  it('自動移動していない時の移動の終了は false を返す', () => {
    const { result } = renderHook(() =>
      useFollowPath(() => true, vi.fn<() => void>()),
    )

    expect(result.current.notifyMoveEnd()).toBe(false)
  })

  it('空の経路は即座に終了する', () => {
    const tryMove = vi.fn<(cell: HexCell) => boolean>(() => true)
    const onEnd = vi.fn<(blockedCell?: HexCell) => void>()
    const { result } = renderHook(() => useFollowPath(tryMove, onEnd))

    act(() => result.current.followPath([]))

    expect(tryMove).not.toHaveBeenCalled()
    expect(onEnd).toHaveBeenCalledWith()
  })
})
