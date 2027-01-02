import { act, renderHook, waitFor } from '@testing-library/react'

import { useEnergyStoreApi } from '@/components/pages/expedition/_stores/energy'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { DEFAULT_STAGE_LAYOUT } from '../../../../../_contexts/stage-layout/constants'
import { useStageSeed } from '../../../../../_contexts/stage-seed'
import { useExpeditionEventDispatcher } from '../../../../../_events'
import { PERFORMANCE_KIND } from '../../../../../_lib/is-performing'
import { useFogStoreApi } from '../../../../../_stores/fog'
import { useGamePhaseStoreApi } from '../../../../../_stores/game-phase'
import { useMoveHistoryStoreApi } from '../../../../../_stores/move-history'
import { usePlayerActivityStoreApi } from '../../../../../_stores/player-activity'
import { useTimelineStoreApi } from '../../../../../_stores/timeline'
import { ExpeditionProviders } from '../../../../../index.providers'

import { useResetToCheckpointEventListener } from './use-reset-to-checkpoint-event-listener'

vi.unmock('zustand')

const setupResetToCheckpoint = () =>
  renderHook(
    () => {
      useResetToCheckpointEventListener()

      return {
        energy: useEnergyStoreApi(),
        expeditionDispatch: useExpeditionEventDispatcher(),
        fog: useFogStoreApi(),
        gamePhase: useGamePhaseStoreApi(),
        moveHistory: useMoveHistoryStoreApi(),
        playerActivity: usePlayerActivityStoreApi(),
        seed: useStageSeed().seed,
        timeline: useTimelineStoreApi(),
      }
    },
    { wrapper: ExpeditionProviders },
  ).result

describe('useResetToCheckpointEventListener', () => {
  it('停止中なら、上昇の後に配下を再マウントして盤面ごと初期状態へ戻す', async () => {
    const result = setupResetToCheckpoint()
    const { energy, expeditionDispatch, fog } = result.current
    const { max } = energy.getState().getEnergyInfo(PLAYER_ACTOR_ID)

    act(() => {
      energy.getState().consume(PLAYER_ACTOR_ID, 1)
      fog.getState().markVisited({ q: 2, r: 3 })
    })

    await act(async () => {
      await expect(
        expeditionDispatch['Expedition-reset-to-checkpoint'](undefined),
      ).resolves.toBe(true)
    })

    // 上昇の間は再マウントせず、再度の要求を拒否する
    expect(result.current.energy).toBe(energy)
    await expect(
      expeditionDispatch['Expedition-reset-to-checkpoint'](undefined),
    ).resolves.toBe(false)

    await waitFor(() => expect(result.current.energy).not.toBe(energy), {
      timeout: 3000,
    })
    expect(
      result.current.energy.getState().getEnergyInfo(PLAYER_ACTOR_ID).current,
    ).toBe(max)
    expect(result.current.fog.getState().currentCell).toEqual(
      DEFAULT_STAGE_LAYOUT.start,
    )
    expect(result.current.fog.getState().visitedKeys.has('2,3')).toBe(false)
    expect(result.current.seed).toBeUndefined()
    // 履歴は再マウントの外にあるため残り、リセットが記録される
    expect(result.current.moveHistory.getState().entries).toEqual([
      { kind: 'reset' },
    ])
  })

  it('ゴール後は、上昇の後に新しい seed の盤面へ変える', async () => {
    const result = setupResetToCheckpoint()
    const { expeditionDispatch, gamePhase } = result.current

    act(() => {
      gamePhase.getState().startPlaying()
      gamePhase.getState().reachGoal()
      gamePhase.getState().arriveAtGoal()
    })
    await act(async () => {
      await expect(
        expeditionDispatch['Expedition-reset-to-checkpoint'](undefined),
      ).resolves.toBe(true)
    })
    expect(result.current.seed).toBeUndefined()

    await waitFor(
      () => expect(result.current.seed).toEqual(expect.any(Number)),
      {
        timeout: 3000,
      },
    )
    expect(result.current.gamePhase.getState().phase).toBe('starting')
    // 盤面が変わるため、履歴も新しくなる
    expect(result.current.moveHistory.getState().entries).toEqual([])
  })

  it('演出の最中は拒否する', async () => {
    const { expeditionDispatch, timeline } = setupResetToCheckpoint().current

    act(() => {
      timeline.getState().add(
        {
          action: { kind: PERFORMANCE_KIND },
          actorId: PLAYER_ACTOR_ID,
          id: 'performance',
          phases: [{ duration: 60_000, phase: 'execution' }],
        },
        0,
      )
    })

    await expect(
      expeditionDispatch['Expedition-reset-to-checkpoint'](undefined),
    ).resolves.toBe(false)
  })

  it.each(['moving', 'charging'] as const)(
    '%s の間は拒否し、停止後は受理する',
    async (activity) => {
      const result = setupResetToCheckpoint()
      const { expeditionDispatch, moveHistory, playerActivity } = result.current

      act(() => {
        playerActivity.getState().setActivity(activity)
      })
      await expect(
        expeditionDispatch['Expedition-reset-to-checkpoint'](undefined),
      ).resolves.toBe(false)
      expect(moveHistory.getState().entries).toEqual([])

      act(() => {
        playerActivity.getState().setActivity('idle')
      })
      await act(async () => {
        await expect(
          expeditionDispatch['Expedition-reset-to-checkpoint'](undefined),
        ).resolves.toBe(true)
      })
      expect(moveHistory.getState().entries).toEqual([{ kind: 'reset' }])
    },
  )
})
