import { act, renderHook } from '@testing-library/react'
import { PropsWithChildren } from 'react'

import {
  HexStageEventProvider,
  useHexStageEventDispatcher,
} from '@/components/pages/expedition/_stage-components/hex-stage/_events'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { DisplaySettingsStoreProvider } from '../../../../../_stores/display-settings'
import {
  FollowPathStoreProvider,
  useFollowPathStoreApi,
} from '../../../../../_stores/follow-path'
import {
  GameClockStoreProvider,
  useGameClockStoreApi,
} from '../../../../../_stores/game-clock'
import {
  TimelineStoreProvider,
  useTimelineStoreApi,
} from '../../../../../_stores/timeline'

import { useAddMoveIntentOnMove } from './use-add-move-intent-on-move'

vi.unmock('zustand')

const Wrapper = (props: PropsWithChildren) => (
  <HexStageEventProvider>
    <DisplaySettingsStoreProvider>
      <GameClockStoreProvider>
        <TimelineStoreProvider>
          <FollowPathStoreProvider>{props.children}</FollowPathStoreProvider>
        </TimelineStoreProvider>
      </GameClockStoreProvider>
    </DisplaySettingsStoreProvider>
  </HexStageEventProvider>
)

const setup = () => {
  const { result } = renderHook(
    () => {
      useAddMoveIntentOnMove()

      return {
        followPathStoreApi: useFollowPathStoreApi(),
        gameClockStoreApi: useGameClockStoreApi(),
        hexStageEventDispatcher: useHexStageEventDispatcher(),
        timelineStoreApi: useTimelineStoreApi(),
      }
    },
    { wrapper: Wrapper },
  )

  /** 移動の開始を通知する */
  const moveStart = (actorId = PLAYER_ACTOR_ID) =>
    act(async () => {
      await result.current.hexStageEventDispatcher['HexStage-move-start']({
        actorId,
      })
    })

  // 自動移動中にする
  act(() =>
    result.current.followPathStoreApi.getState().start([{ q: 0, r: 1 }]),
  )

  return { ...result.current, moveStart }
}

beforeEach(() => {
  // 毎フレームの進行（requestAnimationFrame）を止め、テストから時計を進める
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('useAddMoveIntentOnMove', () => {
  it('player の自動移動の開始ごとに、現在時刻から move 企図を始める', async () => {
    const { gameClockStoreApi, moveStart, timelineStoreApi } = setup()

    act(() => gameClockStoreApi.getState().advance(100))
    await moveStart()

    /** 追加された企図 */
    const [added] = timelineStoreApi.getState().timeline.active

    expect(added.intent).toMatchObject({
      actorId: PLAYER_ACTOR_ID,
      phases: [{ phase: 'execution' }],
    })
    expect(added.phaseEndsAt).toBe(100 + added.intent.phases[0].duration)
  })

  it('所要時間の経過で企図の終了を記録する', async () => {
    const { gameClockStoreApi, moveStart, timelineStoreApi } = setup()

    await moveStart()

    /** 企図の所要時間 */
    const duration =
      timelineStoreApi.getState().timeline.active[0].intent.phases[0].duration

    act(() => gameClockStoreApi.getState().advance(duration))

    expect(timelineStoreApi.getState().log).toEqual([
      { at: 0, edge: 'start', intentId: 'move-1', phase: 'execution' },
      { at: duration, edge: 'end', intentId: 'move-1', phase: 'execution' },
    ])
  })

  it('自動移動中でない移動（クリックの移動）は載せない', async () => {
    const { followPathStoreApi, moveStart, timelineStoreApi } = setup()

    act(() => followPathStoreApi.getState().end())
    await moveStart()

    expect(timelineStoreApi.getState().timeline.active).toEqual([])
  })

  it('他の actor の移動は載せない', async () => {
    const { moveStart, timelineStoreApi } = setup()

    await moveStart('mob-1')

    expect(timelineStoreApi.getState().timeline.active).toEqual([])
  })
})
