import { act, renderHook } from '@testing-library/react'
import { PropsWithChildren } from 'react'

import {
  ActorsStoreProvider,
  useActorsStoreApi,
} from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import {
  GameClockStoreProvider,
  useGameClockStoreApi,
} from '../../../../../_stores/game-clock'
import {
  TimelineStoreProvider,
  useTimelineStoreApi,
} from '../../../../../_stores/timeline'

import { useEffectEndMoveOnMoveIntentEnd } from './use-effect-end-move-on-move-intent-end'

vi.unmock('zustand')

const Wrapper = (props: PropsWithChildren) => (
  <ActorsStoreProvider initialActors={{ [PLAYER_ACTOR_ID]: { q: 0, r: 0 } }}>
    <GameClockStoreProvider>
      <TimelineStoreProvider>{props.children}</TimelineStoreProvider>
    </GameClockStoreProvider>
  </ActorsStoreProvider>
)

/** 企図の所要時間 */
const DURATION = 300

const setup = () => {
  const { result } = renderHook(
    () => {
      useEffectEndMoveOnMoveIntentEnd()

      return {
        actorsStoreApi: useActorsStoreApi(),
        gameClockStoreApi: useGameClockStoreApi(),
        timelineStoreApi: useTimelineStoreApi(),
      }
    },
    { wrapper: Wrapper },
  )

  const { actorsStoreApi, gameClockStoreApi, timelineStoreApi } = result.current

  /** player を移動中にし、企図 id の企図を現在時刻から始める */
  const startMove = (id: string) =>
    act(() => {
      actorsStoreApi.getState().moveActor(PLAYER_ACTOR_ID, { q: 1, r: 0 })
      timelineStoreApi.getState().add(
        {
          actorId: PLAYER_ACTOR_ID,
          id,
          phases: [{ duration: DURATION, phase: 'execution' }],
        },
        gameClockStoreApi.getState().now,
      )
    })

  /** 時計を ms 進める */
  const advance = (ms: number) =>
    act(() => gameClockStoreApi.getState().advance(ms))

  /** player が移動中か */
  const isMoving = () => actorsStoreApi.getState().moving[PLAYER_ACTOR_ID]

  return { advance, isMoving, startMove }
}

beforeEach(() => {
  // 毎フレームの進行（requestAnimationFrame）を止め、テストから時計を進める
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('useEffectEndMoveOnMoveIntentEnd', () => {
  it('移動の企図の終了で、移動中の項目を外す', () => {
    const { advance, isMoving, startMove } = setup()

    startMove('move-1')
    advance(DURATION - 1)

    expect(isMoving()).toBe(true)

    advance(1)

    expect(isMoving()).toBeUndefined()
  })

  it('移動以外の企図の終了では外さない', () => {
    const { advance, isMoving, startMove } = setup()

    startMove('energy-out-1')
    advance(DURATION)

    expect(isMoving()).toBe(true)
  })
})
