import { act, renderHook } from '@testing-library/react'

import { useHexStageEventListener } from '@/components/pages/expedition/_stage-components/hex-stage/_events'
import { HexCell } from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { useActorsStoreApi } from '@/components/pages/expedition/_stores/actors'

import { DEFAULT_STAGE_LAYOUT } from '../../../../../_contexts/stage-layout/constants'
import { useGameClockStoreApi } from '../../../../../_stores/game-clock'
import { useGamePhaseStoreApi } from '../../../../../_stores/game-phase'
import { useTimelineStoreApi } from '../../../../../_stores/timeline'
import { ExpeditionProviders } from '../../../../../index.providers'
import { AddMoveIntent, HandleFollowPathEnd } from '../index.types'

import { useAddMoveIntent } from './use-add-move-intent'
import { useEffectRegisterMoveResolver } from './use-effect-register-move-resolver'
import { useMoveSituation } from './use-move-situation'

vi.unmock('zustand')

/** 結果の処理を登録し、移動の企図を足せるようにする */
const setup = () => {
  /** 呼ばれた順の記録 */
  const calls: string[] = []
  const handleCellChange = vi.fn<(cell: HexCell) => void>(() => {
    calls.push('cell-change')
  })
  const handleFollowPathEnd = vi.fn<HandleFollowPathEnd>()
  const { result } = renderHook(
    () => {
      const moveSituation = useMoveSituation()

      useEffectRegisterMoveResolver(
        moveSituation,
        handleCellChange,
        handleFollowPathEnd,
      )
      useHexStageEventListener('HexStage-move-start', () => {
        calls.push('move-start')
      })

      return {
        actorsStoreApi: useActorsStoreApi(),
        addMoveIntent: useAddMoveIntent(moveSituation),
        gameClockStoreApi: useGameClockStoreApi(),
        gamePhaseStoreApi: useGamePhaseStoreApi(),
        timelineStoreApi: useTimelineStoreApi(),
      }
    },
    { wrapper: ExpeditionProviders },
  )

  // 開始時の演出を終え、マスへ進入できるフェーズにする
  act(() => result.current.gamePhaseStoreApi.getState().startPlaying())

  /** 移動の企図を足し、その結果を返す */
  const add = (cell: HexCell) => {
    /** 企図を足せたか */
    let added: ReturnType<AddMoveIntent> | undefined

    act(() => {
      added = result.current.addMoveIntent(cell)
    })

    return added
  }
  /** player の位置 */
  const getCell = () =>
    result.current.actorsStoreApi.getState().actors[PLAYER_ACTOR_ID].cell

  return { add, calls, getCell, handleCellChange, ...result.current }
}

beforeEach(() => {
  // 毎フレームの進行（requestAnimationFrame）を止め、テストから時計を進める
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

test('足した時点で位置を更新し、移動の開始・現在地の変更の順に知らせる', () => {
  const { add, calls, getCell, handleCellChange } = setup()

  expect(add({ q: 0, r: 1 })).toBe('added')
  expect(getCell()).toEqual({ q: 0, r: 1 })
  expect(handleCellChange).toHaveBeenCalledExactlyOnceWith({ q: 0, r: 1 })
  expect(calls).toEqual(['move-start', 'cell-change'])
})

test('移動中は足さず、移動の企図が終わったら足せる', () => {
  const { add, gameClockStoreApi, getCell, timelineStoreApi } = setup()

  add({ q: 0, r: 1 })

  expect(add({ q: 0, r: 2 })).toBe('busy')
  expect(getCell()).toEqual({ q: 0, r: 1 })

  /** 移動の企図が終わる時刻 */
  const { phaseEndsAt } = timelineStoreApi.getState().timeline.active[0]

  act(() => gameClockStoreApi.getState().advance(phaseEndsAt))

  expect(add({ q: 0, r: 2 })).toBe('added')
  expect(getCell()).toEqual({ q: 0, r: 2 })
})

test('進入できないマスへは企図を足さない', () => {
  const { add, getCell, timelineStoreApi } = setup()

  expect(add(DEFAULT_STAGE_LAYOUT.obstacles[0])).toBe('blocked')
  expect(getCell()).toEqual({ q: 0, r: 0 })
  expect(timelineStoreApi.getState().log).toEqual([])
})
