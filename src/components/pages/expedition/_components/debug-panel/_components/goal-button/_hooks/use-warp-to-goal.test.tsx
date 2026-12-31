import { act, renderHook } from '@testing-library/react'

import { HexStageHandle } from '@/components/pages/expedition/_stage-components/hex-stage'
import { useHexStageHandleRef } from '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle'

import { useStageLayout } from '../../../../../_contexts/stage-layout'
import { useFogStoreApi } from '../../../../../_stores/fog'
import { useGamePhaseStoreApi } from '../../../../../_stores/game-phase'
import { usePlayerActivityStoreApi } from '../../../../../_stores/player-activity'
import { ExpeditionProviders } from '../../../../../index.providers'

import { useWarpToGoal } from './use-warp-to-goal'

vi.unmock('zustand')

/** 対象の hook と、確認に使う store・`warp` のモックを用意する */
const renderWarpToGoal = () => {
  const { result } = renderHook(
    () => ({
      fog: useFogStoreApi(),
      gamePhase: useGamePhaseStoreApi(),
      goal: useStageLayout().goal,
      handleRef: useHexStageHandleRef(),
      playerActivity: usePlayerActivityStoreApi(),
      warpToGoal: useWarpToGoal(),
    }),
    { wrapper: ExpeditionProviders },
  )
  /** `HexStageHandle.warp` のモック */
  const warp = vi.fn<HexStageHandle['warp']>()

  result.current.handleRef.current = {
    panCamera: vi.fn<HexStageHandle['panCamera']>(),
    resetCameraPan: vi.fn<HexStageHandle['resetCameraPan']>(),
    setCameraScale: vi.fn<HexStageHandle['setCameraScale']>(),
    setFitsFloor: vi.fn<HexStageHandle['setFitsFloor']>(),
    setTilt: vi.fn<HexStageHandle['setTilt']>(),
    setTopOpen: vi.fn<HexStageHandle['setTopOpen']>(),
    warp,
  }

  return { current: result.current, warp }
}

describe('useWarpToGoal', () => {
  it('playing の停止中は、clearing へ進めてゴールへ移す', () => {
    const { current, warp } = renderWarpToGoal()

    act(() => {
      current.gamePhase.getState().startPlaying()
      current.warpToGoal()
    })

    expect(current.gamePhase.getState().phase).toBe('clearing')
    expect(current.fog.getState().currentCell).toEqual(current.goal)
    expect(warp).toHaveBeenCalledExactlyOnceWith(current.goal)
  })

  it('開始時の演出中・ゴール済みでは移さない', () => {
    const { current, warp } = renderWarpToGoal()

    act(() => current.warpToGoal())
    expect(warp).not.toHaveBeenCalled()

    act(() => {
      current.gamePhase.getState().startPlaying()
      current.warpToGoal()
      current.warpToGoal()
    })
    expect(warp).toHaveBeenCalledTimes(1)
  })

  it('停止中でなければ移さない', () => {
    const { current, warp } = renderWarpToGoal()

    act(() => {
      current.gamePhase.getState().startPlaying()
      current.playerActivity.setState({ activity: 'charging' })
      current.warpToGoal()
    })

    expect(current.gamePhase.getState().phase).toBe('playing')
    expect(warp).not.toHaveBeenCalled()
  })
})
