import { act, renderHook } from '@testing-library/react'

import { ENERGY_OUT_DELAY_MS } from '@/components/pages/expedition/_stores/energy/constants'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import {
  HexStageEventProvider,
  useHexStageEventDispatcher,
} from '@/components/pages/expedition/_stage-components/hex-stage/_events'

import { useEnergyOutAfterStop } from './use-energy-out-after-stop'

const renderAfterStop = () => {
  const energyOut = vi.fn<() => Promise<void>>(async () => {})
  const { result } = renderHook(
    () => ({
      dispatcher: useHexStageEventDispatcher(),
      energyOutAfterStop: useEnergyOutAfterStop(PLAYER_ACTOR_ID, energyOut),
    }),
    { wrapper: HexStageEventProvider },
  )

  const moveStart = (actorId = PLAYER_ACTOR_ID) =>
    act(async () => {
      await result.current.dispatcher['HexStage-move-start']({ actorId })
    })
  const moveStop = (actorId = PLAYER_ACTOR_ID) =>
    act(async () => {
      await result.current.dispatcher['HexStage-move-stop']({ actorId })
    })
  const callEnergyOut = () => act(() => result.current.energyOutAfterStop())

  return { callEnergyOut, energyOut, moveStart, moveStop }
}

describe('useEnergyOutAfterStop', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('移動中でなければそのまま energyOut を呼ぶ', async () => {
    const { callEnergyOut, energyOut } = renderAfterStop()

    await callEnergyOut()

    expect(energyOut).toHaveBeenCalledTimes(1)
  })

  it('移動中は保留し、停止の ENERGY_OUT_DELAY_MS 後に呼ぶ', async () => {
    const { callEnergyOut, energyOut, moveStart, moveStop } = renderAfterStop()

    await moveStart()
    await callEnergyOut()

    expect(energyOut).not.toHaveBeenCalled()

    await moveStop()
    act(() => vi.advanceTimersByTime(ENERGY_OUT_DELAY_MS - 1))

    expect(energyOut).not.toHaveBeenCalled()

    act(() => vi.advanceTimersByTime(1))

    expect(energyOut).toHaveBeenCalledTimes(1)
  })

  it('保留が偶数回なら打ち消し合い呼ばない', async () => {
    const { callEnergyOut, energyOut, moveStart, moveStop } = renderAfterStop()

    await moveStart()
    await callEnergyOut()
    await callEnergyOut()
    await moveStop()
    act(() => vi.advanceTimersByTime(ENERGY_OUT_DELAY_MS))

    expect(energyOut).not.toHaveBeenCalled()
  })

  it('停止後の待ち時間中に呼ばれた分も保留に含める', async () => {
    const { callEnergyOut, energyOut, moveStart, moveStop } = renderAfterStop()

    await moveStart()
    await callEnergyOut()
    await moveStop()
    await callEnergyOut()
    act(() => vi.advanceTimersByTime(ENERGY_OUT_DELAY_MS))

    expect(energyOut).not.toHaveBeenCalled()
  })

  it('停止の直後に初めて呼ばれても、停止の ENERGY_OUT_DELAY_MS 後に呼ぶ', async () => {
    const { callEnergyOut, energyOut, moveStart, moveStop } = renderAfterStop()

    await moveStart()
    await moveStop()
    act(() => vi.advanceTimersByTime(1))
    await callEnergyOut()
    act(() => vi.advanceTimersByTime(ENERGY_OUT_DELAY_MS - 2))

    expect(energyOut).not.toHaveBeenCalled()

    act(() => vi.advanceTimersByTime(1))

    expect(energyOut).toHaveBeenCalledTimes(1)
  })

  it('待ち時間中に再び動いて止まったら、最後の停止から数える', async () => {
    const { callEnergyOut, energyOut, moveStart, moveStop } = renderAfterStop()

    await moveStart()
    await moveStop()
    act(() => vi.advanceTimersByTime(ENERGY_OUT_DELAY_MS - 1))
    await moveStart()
    await moveStop()
    await callEnergyOut()
    act(() => vi.advanceTimersByTime(ENERGY_OUT_DELAY_MS - 1))

    expect(energyOut).not.toHaveBeenCalled()

    act(() => vi.advanceTimersByTime(1))

    expect(energyOut).toHaveBeenCalledTimes(1)
  })

  it('移動中でない時の停止の通知では何もしない', async () => {
    const { callEnergyOut, energyOut, moveStart, moveStop } = renderAfterStop()

    await moveStart()
    await callEnergyOut()
    await moveStop()
    await moveStop()
    act(() => vi.advanceTimersByTime(ENERGY_OUT_DELAY_MS))

    expect(energyOut).toHaveBeenCalledTimes(1)
  })

  it('他の actor の移動は無視する', async () => {
    const { callEnergyOut, energyOut, moveStart } = renderAfterStop()

    await moveStart('mob-1')
    await callEnergyOut()

    expect(energyOut).toHaveBeenCalledTimes(1)
  })
})
