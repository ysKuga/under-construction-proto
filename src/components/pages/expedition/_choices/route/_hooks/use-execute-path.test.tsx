import { act, renderHook } from '@testing-library/react'
import { PropsWithChildren, useState } from 'react'

import { ActorsStoreProvider } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { StageLayoutProvider } from '../../../_contexts/stage-layout'
import { DEFAULT_STAGE_LAYOUT } from '../../../_contexts/stage-layout/constants'
import { useExpeditionEventListener } from '../../../_events'
import { ExpeditionEventContext } from '../../../_events/_contexts/event-context'
import { usePreviewPath } from '../../../_hooks/use-preview-path'
import { DisplaySettingsStoreProvider } from '../../../_stores/display-settings'
import {
  FollowPathStoreProvider,
  useFollowPathStoreApi,
} from '../../../_stores/follow-path'
import { GameClockStoreProvider } from '../../../_stores/game-clock'
import { MoveHistoryStoreProvider } from '../../../_stores/move-history'
import {
  TimelineStoreProvider,
  useTimelineStoreApi,
} from '../../../_stores/timeline'
import {
  useWaypointFlowStoreApi,
  WaypointFlowStoreProvider,
} from '../../../_stores/waypoint-flow'

import { useExecutePath } from './use-execute-path'

vi.unmock('zustand')

/** listener（`ExpeditionEventListeners`）を含めず EventTarget のみ配布する */
const Wrapper = (props: PropsWithChildren) => {
  const [eventTarget] = useState(() => new EventTarget())

  return (
    <StageLayoutProvider stageLayout={DEFAULT_STAGE_LAYOUT}>
      <ExpeditionEventContext.Provider value={eventTarget}>
        <ActorsStoreProvider
          initialActors={{ [PLAYER_ACTOR_ID]: { q: 0, r: 0 } }}
        >
          <MoveHistoryStoreProvider>
            <FollowPathStoreProvider>
              <WaypointFlowStoreProvider>
                <DisplaySettingsStoreProvider>
                  <GameClockStoreProvider>
                    <TimelineStoreProvider>
                      {props.children}
                    </TimelineStoreProvider>
                  </GameClockStoreProvider>
                </DisplaySettingsStoreProvider>
              </WaypointFlowStoreProvider>
            </FollowPathStoreProvider>
          </MoveHistoryStoreProvider>
        </ActorsStoreProvider>
      </ExpeditionEventContext.Provider>
    </StageLayoutProvider>
  )
}

/**
 * 2 マス以上離れたマスへの経路を提示した状態にする
 *
 * @param rejects 実行の可否を問う event を拒否するか
 */
const setup = (rejects: boolean) => {
  const { result } = renderHook(
    () => {
      useExpeditionEventListener('Expedition-execute-path', (event) => {
        if (rejects) event.preventDefault()
      })

      return {
        executePath: useExecutePath(),
        followPathStoreApi: useFollowPathStoreApi(),
        previewPath: usePreviewPath(),
        timelineStoreApi: useTimelineStoreApi(),
        waypointFlowStoreApi: useWaypointFlowStoreApi(),
      }
    },
    { wrapper: Wrapper },
  )

  act(() =>
    result.current.waypointFlowStoreApi.getState().propose({ q: 0, r: 3 }),
  )

  return result
}

beforeEach(() => {
  // 毎フレームの進行（requestAnimationFrame）を止める
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

test('経路の各マスへの移動の企図を順に足し、自動移動中にする', async () => {
  const result = setup(false)
  const { followPathStoreApi, previewPath, timelineStoreApi } = result.current

  await act(() => result.current.executePath())

  const { active, queued } = timelineStoreApi.getState().timeline
  /** 足した企図（進む順） */
  const intents = [...active.map(({ intent }) => intent), ...queued]

  expect(previewPath.length).toBeGreaterThan(1)
  expect(intents.map(({ action }) => action?.cell)).toEqual(previewPath)
  expect(followPathStoreApi.getState().followingPath).toEqual(previewPath)
})

test('実行を拒否されたら企図を足さない', async () => {
  const result = setup(true)

  await act(() => result.current.executePath())

  expect(result.current.timelineStoreApi.getState().log).toEqual([])
  expect(result.current.followPathStoreApi.getState().isFollowing()).toBe(false)
})

test('企図の進行中は開始せず、経路の提示を残す。終わった後は開始できる', async () => {
  const result = setup(false)
  const { followPathStoreApi, timelineStoreApi, waypointFlowStoreApi } =
    result.current

  act(() =>
    timelineStoreApi.getState().add(
      {
        action: { kind: 'energy-recover' },
        actorId: PLAYER_ACTOR_ID,
        id: 'recover',
        phases: [{ duration: 500, phase: 'outcome' }],
      },
      0,
    ),
  )
  await act(() => result.current.executePath())

  expect(followPathStoreApi.getState().isFollowing()).toBe(false)
  expect(waypointFlowStoreApi.getState().flowState).toBe('proposing')

  act(() => timelineStoreApi.getState().advance(500))
  await act(() => result.current.executePath())

  expect(followPathStoreApi.getState().isFollowing()).toBe(true)
})
