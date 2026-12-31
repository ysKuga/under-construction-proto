import { act, render, screen } from '@testing-library/react'
import { PropsWithChildren } from 'react'

import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import {
  ActorsStoreProvider,
  useActorsStoreApi,
} from '@/components/pages/expedition/_stores/actors'
import {
  EnergyStoreProvider,
  useEnergyStoreApi,
} from '@/components/pages/expedition/_stores/energy'

import {
  ExpeditionEventProvider,
  useExpeditionEventDispatcher,
  useExpeditionEventListener,
} from '../../_events'
import { CarriedItemStoreProvider } from '../../_stores/carried-items'
import { ChoicesStoreProvider, useChoicesStore } from '../../_stores/choices'
import { GameClockStoreProvider } from '../../_stores/game-clock'
import {
  GamePhaseStoreProvider,
  useGamePhaseStoreApi,
} from '../../_stores/game-phase'
import { MoveHistoryStoreProvider } from '../../_stores/move-history'
import {
  PlayerActivityStoreProvider,
  usePlayerActivityStoreApi,
} from '../../_stores/player-activity'
import { TimelineStoreProvider } from '../../_stores/timeline'

import { ResetChoice } from '.'

vi.unmock('zustand')

/** 「リセット」の選択肢の描画に要る Provider 群 */
const Wrapper = (props: PropsWithChildren) => (
  <GamePhaseStoreProvider>
    <EnergyStoreProvider>
      <MoveHistoryStoreProvider>
        <CarriedItemStoreProvider>
          <PlayerActivityStoreProvider>
            <ChoicesStoreProvider>
              <ExpeditionEventProvider>
                <GameClockStoreProvider>
                  <TimelineStoreProvider>
                    <ActorsStoreProvider
                      initialActors={{ [PLAYER_ACTOR_ID]: { q: 0, r: 0 } }}
                    >
                      {props.children}
                    </ActorsStoreProvider>
                  </TimelineStoreProvider>
                </GameClockStoreProvider>
              </ExpeditionEventProvider>
            </ChoicesStoreProvider>
          </PlayerActivityStoreProvider>
        </CarriedItemStoreProvider>
      </MoveHistoryStoreProvider>
    </EnergyStoreProvider>
  </GamePhaseStoreProvider>
)

/** 「リセット」の選択肢と、状態を変える store api・event を描画する */
const setup = () => {
  /** リセットの要求の listener */
  const onReset = vi.fn<(event: Event) => void>()
  /** 拒否の通知の listener */
  const onActionRejected = vi.fn<() => void>()
  /** 描画中に得た store api・event */
  const current = {} as {
    /** player の行為の store */
    activity: ReturnType<typeof usePlayerActivityStoreApi>
    /** actor の store */
    actors: ReturnType<typeof useActorsStoreApi>
    /** 登録済みの選択肢 */
    choices: ReturnType<typeof useChoicesStore>
    /** event の発行 */
    dispatcher: ReturnType<typeof useExpeditionEventDispatcher>
    /** EN の store */
    energy: ReturnType<typeof useEnergyStoreApi>
    /** ゲームのフェーズの store */
    gamePhase: ReturnType<typeof useGamePhaseStoreApi>
  }

  /** event を購読し、store api を `current` へ写す */
  const Probe = () => {
    useExpeditionEventListener('Expedition-reset-to-checkpoint', onReset)
    useExpeditionEventListener('Expedition-action-rejected', onActionRejected)
    Object.assign(current, {
      activity: usePlayerActivityStoreApi(),
      actors: useActorsStoreApi(),
      choices: useChoicesStore((state) => state.choices),
      dispatcher: useExpeditionEventDispatcher(),
      energy: useEnergyStoreApi(),
      gamePhase: useGamePhaseStoreApi(),
    })

    return null
  }

  render(
    <>
      <ResetChoice />
      <Probe />
    </>,
    { wrapper: Wrapper },
  )

  return {
    /** 描画中に得た store api・event */
    current,
    /** 拒否の通知の listener */
    onActionRejected,
    /** リセットの要求の listener */
    onReset,
    /** 「リセット」を選ぶ */
    select: () =>
      act(async () => {
        await current.dispatcher['Expedition-choice-select']({ id: 'reset' })
      }),
  }
}

describe('ResetChoice', () => {
  it('常駐の選択肢として登録し、確認してからリセットを要求する', async () => {
    const { current, onReset, select } = setup()

    expect(current.choices).toMatchObject([{ id: 'reset', resident: true }])

    await select()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(onReset).not.toHaveBeenCalled()

    await act(async () =>
      screen.getByRole('button', { name: 'リセット' }).click(),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onReset).toHaveBeenCalledTimes(1)
  })

  it('確認でキャンセルしたら、要求しない', async () => {
    const { onReset, select } = setup()

    await select()
    await act(async () =>
      screen.getByRole('button', { name: 'キャンセル' }).click(),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onReset).not.toHaveBeenCalled()
  })

  it('EN 切れで手持ちがなければ、常駐として扱わず、確認せずに要求する', async () => {
    const { current, onReset, select } = setup()
    const { actors, energy } = current
    /** EN の上限 */
    const { max } = energy.getState().getEnergyInfo(PLAYER_ACTOR_ID)

    act(() => {
      energy.getState().consume(PLAYER_ACTOR_ID, max)
      actors.getState().setCurrentAction(PLAYER_ACTOR_ID, 'energy-out')
    })
    expect(current.choices).toMatchObject([{ id: 'reset', resident: false }])

    await select()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onReset).toHaveBeenCalledTimes(1)
  })

  it('ゴール後は、確認せずに要求する', async () => {
    const { current, onReset, select } = setup()

    act(() => {
      current.gamePhase.getState().reachGoal()
      current.gamePhase.getState().arriveAtGoal()
    })

    await select()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onReset).toHaveBeenCalledTimes(1)
  })

  it('移動中は、確認を出さずに拒否を通知する', async () => {
    const { current, onActionRejected, onReset, select } = setup()

    onReset.mockImplementation((event) => event.preventDefault())
    act(() => current.activity.getState().setActivity('moving'))

    await select()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onActionRejected).toHaveBeenCalledTimes(1)
  })
})
