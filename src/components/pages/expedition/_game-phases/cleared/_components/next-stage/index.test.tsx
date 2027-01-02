import { act, render, screen } from '@testing-library/react'
import { PropsWithChildren } from 'react'

import {
  ActorElementsStoreProvider,
  useActorElementsStore,
} from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actor-elements'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { EnergyStoreProvider } from '@/components/pages/expedition/_stores/energy'

import {
  ExpeditionEventProvider,
  useExpeditionEventListener,
} from '../../../../_events'
import { CarriedItemStoreProvider } from '../../../../_stores/carried-items'
import { GameClockStoreProvider } from '../../../../_stores/game-clock'
import {
  GamePhaseStoreProvider,
  useGamePhaseStoreApi,
} from '../../../../_stores/game-phase'
import { MoveHistoryStoreProvider } from '../../../../_stores/move-history'
import { PlayerActivityStoreProvider } from '../../../../_stores/player-activity'
import { TimelineStoreProvider } from '../../../../_stores/timeline'

import { NextStage } from '.'

vi.unmock('zustand')

/** `NextStage` の描画に要る Provider 群 */
const Wrapper = (props: PropsWithChildren) => (
  <GamePhaseStoreProvider>
    <EnergyStoreProvider>
      <MoveHistoryStoreProvider>
        <CarriedItemStoreProvider>
          <PlayerActivityStoreProvider>
            <ExpeditionEventProvider>
              <GameClockStoreProvider>
                <TimelineStoreProvider>
                  <ActorElementsStoreProvider>
                    {props.children}
                  </ActorElementsStoreProvider>
                </TimelineStoreProvider>
              </GameClockStoreProvider>
            </ExpeditionEventProvider>
          </PlayerActivityStoreProvider>
        </CarriedItemStoreProvider>
      </MoveHistoryStoreProvider>
    </EnergyStoreProvider>
  </GamePhaseStoreProvider>
)

/** bot に重ねるボタンの名前 */
const BOT_BUTTON = { name: '次のステージへ進む' }

/** `NextStage` を描画し、ゴールへの到着・クリックの操作を返す */
const setup = () => {
  /** リセットの要求の listener */
  const onReset = vi.fn<(event: Event) => void>()
  /** 拒否の通知の listener */
  const onActionRejected = vi.fn<() => void>()
  /** 描画中に得た store api */
  const current = {} as {
    /** ゲームのフェーズの store */
    gamePhase: ReturnType<typeof useGamePhaseStoreApi>
  }

  /** event を購読し、オーバーレイコンテナを登録する */
  const Probe = () => {
    const registerElement = useActorElementsStore(
      (state) => state.registerElement,
    )

    useExpeditionEventListener('Expedition-reset-to-checkpoint', onReset)
    useExpeditionEventListener('Expedition-action-rejected', onActionRejected)
    Object.assign(current, { gamePhase: useGamePhaseStoreApi() })

    return (
      <div
        ref={(el) => {
          // 再レンダリングでの登録し直しの繰返しを避け、登録のみ行う
          if (el) registerElement(PLAYER_ACTOR_ID, 'container', el)
        }}
      />
    )
  }

  render(
    <>
      <NextStage />
      <Probe />
    </>,
    { wrapper: Wrapper },
  )

  return {
    /** bot がゴールセルの中心へ着く */
    arriveAtGoal: () =>
      act(() => {
        current.gamePhase.getState().reachGoal()
        current.gamePhase.getState().arriveAtGoal()
      }),
    /** ボタンをクリックする */
    click: (name: string) =>
      act(async () => screen.getByRole('button', { name }).click()),
    /** 拒否の通知の listener */
    onActionRejected,
    /** リセットの要求の listener */
    onReset,
  }
}

describe('NextStage', () => {
  it('ゴールへ着くまでは、bot をクリックできない', () => {
    setup()

    expect(screen.queryByRole('button', BOT_BUTTON)).not.toBeInTheDocument()
  })

  it('ゴール後の bot のクリックで確認し、「次へ」でリセットを要求する', async () => {
    const { arriveAtGoal, click, onReset } = setup()

    arriveAtGoal()
    await click(BOT_BUTTON.name)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(onReset).not.toHaveBeenCalled()

    await click('次へ')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onReset).toHaveBeenCalledTimes(1)
  })

  it('リセットを拒否されたら、拒否を通知する', async () => {
    const { arriveAtGoal, click, onActionRejected, onReset } = setup()

    onReset.mockImplementation((event) => event.preventDefault())
    arriveAtGoal()
    await click(BOT_BUTTON.name)
    await click('次へ')
    expect(onActionRejected).toHaveBeenCalledTimes(1)
  })

  it('確認でキャンセルしたら、要求しない', async () => {
    const { arriveAtGoal, click, onReset } = setup()

    arriveAtGoal()
    await click(BOT_BUTTON.name)
    await click('キャンセル')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onReset).not.toHaveBeenCalled()
  })
})
