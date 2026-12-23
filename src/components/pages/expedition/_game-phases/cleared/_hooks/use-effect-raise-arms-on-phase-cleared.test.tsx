import { act, renderHook } from '@testing-library/react'
import { PropsWithChildren } from 'react'

import { ActorsStoreProvider } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { ACTION_ARM_TOGGLE } from '@/components/theater/figure/box-bot'

import { usePlayerActorEventTarget } from '../../../_hooks/use-player-actor-event-target'
import {
  GamePhaseStoreProvider,
  useGamePhaseStoreApi,
} from '../../../_stores/game-phase'

import { useEffectRaiseArmsOnPhaseCleared } from './use-effect-raise-arms-on-phase-cleared'

// actors store の購読（`useStore`）を使うため
vi.unmock('zustand')

const Wrapper = (props: PropsWithChildren) => {
  const { children } = props

  return (
    <ActorsStoreProvider initialActors={{ [PLAYER_ACTOR_ID]: { q: 0, r: 0 } }}>
      <GamePhaseStoreProvider>{children}</GamePhaseStoreProvider>
    </ActorsStoreProvider>
  )
}

const renderRaiseArms = () => {
  const { result } = renderHook(
    () => {
      useEffectRaiseArmsOnPhaseCleared()

      return {
        actorEventTarget: usePlayerActorEventTarget(),
        gamePhaseStoreApi: useGamePhaseStoreApi(),
      }
    },
    { wrapper: Wrapper },
  )
  const { actorEventTarget, gamePhaseStoreApi } = result.current
  const onArmToggle = vi.fn<(event: Event) => void>()

  actorEventTarget.addEventListener(ACTION_ARM_TOGGLE, onArmToggle)

  return { gamePhaseStoreApi, onArmToggle }
}

describe('useEffectRaiseArmsOnPhaseCleared', () => {
  it('cleared へ入った時点で armToggle を 1 回発火する', () => {
    const { gamePhaseStoreApi, onArmToggle } = renderRaiseArms()

    act(() => {
      gamePhaseStoreApi.getState().reachGoal()
    })

    expect(onArmToggle).not.toHaveBeenCalled()

    act(() => {
      gamePhaseStoreApi.getState().arriveAtGoal()
      gamePhaseStoreApi.getState().arriveAtGoal()
    })

    expect(onArmToggle).toHaveBeenCalledTimes(1)
    expect(
      (onArmToggle.mock.calls[0][0] as CustomEvent).detail.upDelta,
    ).toBeGreaterThan(0)
  })
})
