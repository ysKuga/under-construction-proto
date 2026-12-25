import { act, renderHook } from '@testing-library/react'
import { PropsWithChildren } from 'react'

import {
  HexStageEventProvider,
  useHexStageEventDispatcher,
} from '@/components/pages/expedition/_stage-components/hex-stage/_events'
import { HexCell } from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'
import {
  ActorsStoreProvider,
  useActorsStoreApi,
} from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { createPathMoveIntents } from '../../../../_actions/move'
import { GameClockStoreProvider } from '../../../../_stores/game-clock'
import {
  TimelineStoreProvider,
  useTimelineStoreApi,
} from '../../../../_stores/timeline'
import { MOVE_INTENT_ID_PREFIX } from '../../../../constants'

import { useMoveTimingReadout } from './index.hooks'

vi.unmock('zustand')

/** 計測が読む store・event をまとめて置く */
const Wrapper = (props: PropsWithChildren) => (
  <ActorsStoreProvider initialActors={{ [PLAYER_ACTOR_ID]: { q: 0, r: 0 } }}>
    <HexStageEventProvider>
      <GameClockStoreProvider>
        <TimelineStoreProvider>{props.children}</TimelineStoreProvider>
      </GameClockStoreProvider>
    </HexStageEventProvider>
  </ActorsStoreProvider>
)

/** (0,1) → (0,2) の移動の企図（1 マス 300ms）を時刻 0 から始める */
const setup = () => {
  const { result } = renderHook(
    () => ({
      actorsStoreApi: useActorsStoreApi(),
      dispatcher: useHexStageEventDispatcher(),
      moveTimingReadout: useMoveTimingReadout(),
      timelineStoreApi: useTimelineStoreApi(),
    }),
    { wrapper: Wrapper },
  )

  createPathMoveIntents(
    `${MOVE_INTENT_ID_PREFIX}path-1`,
    PLAYER_ACTOR_ID,
    [
      { q: 0, r: 1 },
      { q: 0, r: 2 },
    ],
    300,
  ).forEach((intent) =>
    act(() => result.current.timelineStoreApi.getState().add(intent, 0)),
  )

  /** タイムラインを進める */
  const advance = (until: number) =>
    act(() => result.current.timelineStoreApi.getState().advance(until))
  /** セルへの到達を知らせる */
  const reach = (cell: HexCell, kind: 'move' | 'warp' = 'move') =>
    act(async () => {
      result.current.actorsStoreApi
        .getState()
        .moveActor(PLAYER_ACTOR_ID, cell, { kind })
      await result.current.dispatcher['HexStage-cell-reach']({
        actorId: PLAYER_ACTOR_ID,
        cell,
      })
    })

  return { advance, reach, result }
}

describe('useMoveTimingReadout', () => {
  it.each([
    { name: '企図の終了より先', until: 250 },
    { name: '次のマスの企図の開始より後', until: 350 },
  ])('到達が$nameでも、そのマスの企図の終了と比べる', async ({ until }) => {
    const { advance, reach, result } = setup()

    advance(until)
    await reach({ q: 0, r: 1 })

    expect(result.current.moveTimingReadout?.gmEndsAt).toBe(300)
  })

  it('ワープでの到達は計測しない', async () => {
    const { advance, reach, result } = setup()

    advance(700)
    await reach({ q: 0, r: 0 }, 'warp')

    expect(result.current.moveTimingReadout).toBeUndefined()
  })
})
