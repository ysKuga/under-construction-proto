import { act, renderHook } from '@testing-library/react'
import { PropsWithChildren } from 'react'

import {
  HexStageEventProvider,
  useHexStageEventListener,
} from '@/components/pages/expedition/_stage-components/hex-stage/_events'
import { HexCell } from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'
import {
  ActorsStoreProvider,
  useActorsStoreApi,
} from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { EnergyStoreProvider } from '@/components/pages/expedition/_stores/energy'

import { StageLayoutProvider } from '../../../../../_contexts/stage-layout'
import { DEFAULT_STAGE_LAYOUT } from '../../../../../_contexts/stage-layout/constants'
import { DisplaySettingsStoreProvider } from '../../../../../_stores/display-settings'
import {
  GameClockStoreProvider,
  useGameClockStoreApi,
} from '../../../../../_stores/game-clock'
import { GamePhaseStoreProvider } from '../../../../../_stores/game-phase'
import {
  TimelineStoreProvider,
  useTimelineStoreApi,
} from '../../../../../_stores/timeline'
import { AddMoveIntent, HandleFollowPathEnd } from '../index.types'

import { useAddMoveIntent } from './use-add-move-intent'
import { useEffectRegisterMoveResolver } from './use-effect-register-move-resolver'
import { useMoveSituation } from './use-move-situation'

vi.unmock('zustand')

const Wrapper = (props: PropsWithChildren) => (
  <StageLayoutProvider stageLayout={DEFAULT_STAGE_LAYOUT}>
    <EnergyStoreProvider>
      <ActorsStoreProvider
        initialActors={{ [PLAYER_ACTOR_ID]: { q: 0, r: 0 } }}
      >
        <HexStageEventProvider>
          <GamePhaseStoreProvider>
            <DisplaySettingsStoreProvider>
              <GameClockStoreProvider>
                <TimelineStoreProvider>{props.children}</TimelineStoreProvider>
              </GameClockStoreProvider>
            </DisplaySettingsStoreProvider>
          </GamePhaseStoreProvider>
        </HexStageEventProvider>
      </ActorsStoreProvider>
    </EnergyStoreProvider>
  </StageLayoutProvider>
)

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
        timelineStoreApi: useTimelineStoreApi(),
      }
    },
    { wrapper: Wrapper },
  )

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
