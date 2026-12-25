import { act, renderHook } from '@testing-library/react'
import { PropsWithChildren } from 'react'

import {
  EnergyStoreProvider,
  useEnergyStoreApi,
} from '@/components/pages/expedition/_stores/energy'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import {
  HexStageEventProvider,
  useHexStageEventDispatcher,
} from '@/components/pages/expedition/_stage-components/hex-stage/_events'
import { HexCell } from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'
import { ActorsStoreProvider } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors'

import { StageLayoutProvider } from '../../../../../_contexts/stage-layout'
import { DEFAULT_STAGE_LAYOUT } from '../../../../../_contexts/stage-layout/constants'
import {
  ExpeditionEventProvider,
  useExpeditionEventListener,
} from '../../../../../_events'
import { CarriedItemStoreProvider } from '../../../../../_stores/carried-items'
import { MoveHistoryStoreProvider } from '../../../../../_stores/move-history'
import { PlayerActivityStoreProvider } from '../../../../../_stores/player-activity'
import {
  useWaypointFlowStoreApi,
  WaypointFlowStoreProvider,
} from '../../../../../_stores/waypoint-flow'
import { AddMoveIntent } from '../index.types'

import { useCellClickEventListener } from './use-cell-click-event-listener'

vi.unmock('zustand')

const Wrapper = (props: PropsWithChildren) => (
  <StageLayoutProvider stageLayout={DEFAULT_STAGE_LAYOUT}>
    <EnergyStoreProvider>
      <MoveHistoryStoreProvider>
        <CarriedItemStoreProvider>
          <PlayerActivityStoreProvider>
            <ExpeditionEventProvider>
              <ActorsStoreProvider
                initialActors={{ [PLAYER_ACTOR_ID]: { q: 0, r: 0 } }}
              >
                <HexStageEventProvider>
                  <WaypointFlowStoreProvider>
                    {props.children}
                  </WaypointFlowStoreProvider>
                </HexStageEventProvider>
              </ActorsStoreProvider>
            </ExpeditionEventProvider>
          </PlayerActivityStoreProvider>
        </CarriedItemStoreProvider>
      </MoveHistoryStoreProvider>
    </EnergyStoreProvider>
  </StageLayoutProvider>
)

/**
 * listener を有効化し、`HexStage-cell-click` を発行できるようにする
 *
 * @param addMoveIntent 移動の企図を足す関数（既定は常に進入できない）
 * @param onActionRejected `Expedition-action-rejected` の購読
 * @param onCurrentCellClick `Expedition-current-cell-click` の購読
 */
const renderListener = (
  addMoveIntent = vi.fn<AddMoveIntent>(() => 'blocked'),
  onActionRejected = vi.fn<() => void>(),
  onCurrentCellClick = vi.fn<() => void>(),
) => {
  const { result } = renderHook(
    () => {
      const dispatcher = useHexStageEventDispatcher()

      useCellClickEventListener(addMoveIntent)
      useExpeditionEventListener('Expedition-action-rejected', onActionRejected)
      useExpeditionEventListener(
        'Expedition-current-cell-click',
        onCurrentCellClick,
      )

      return {
        dispatcher,
        energy: useEnergyStoreApi(),
        waypointFlow: useWaypointFlowStoreApi(),
      }
    },
    { wrapper: Wrapper },
  )

  /** セルのクリックを発行する */
  const click = (cell: HexCell) =>
    act(() => result.current.dispatcher['HexStage-cell-click']({ cell }))

  return { addMoveIntent, click, onActionRejected, onCurrentCellClick, result }
}

test('現在マスのクリックでは通知のみ行い、移動も目標設定もしない', async () => {
  const { addMoveIntent, click, onCurrentCellClick, result } = renderListener()

  await click({ q: 0, r: 0 })

  expect(onCurrentCellClick).toHaveBeenCalledTimes(1)
  expect(addMoveIntent).not.toHaveBeenCalled()
  expect(result.current.waypointFlow.getState().flowState).toBe('idle')
})

test.each([
  { kind: 'added', name: '移動の企図を足した' },
  { kind: 'busy', name: '企図の進行中' },
] as const)('$nameなら目標設定しない', async ({ kind }) => {
  const { addMoveIntent, click, result } = renderListener(vi.fn(() => kind))

  await click({ q: 0, r: 1 })

  expect(addMoveIntent).toHaveBeenCalledWith({ q: 0, r: 1 })
  expect(result.current.waypointFlow.getState().flowState).toBe('idle')
})

test('隣接マスでも進入できなければ目標として経路を提示する', async () => {
  const { addMoveIntent, click, result } = renderListener()

  await click({ q: 0, r: 1 })

  expect(addMoveIntent).toHaveBeenCalledWith({ q: 0, r: 1 })
  expect(result.current.waypointFlow.getState().flowState).toBe('proposing')
})

test('非隣接マスでは移動の企図を足さない', async () => {
  const { addMoveIntent, click, onCurrentCellClick } = renderListener()

  await click({ q: 2, r: 0 })

  expect(addMoveIntent).not.toHaveBeenCalled()
  expect(onCurrentCellClick).not.toHaveBeenCalled()
})

test('経路提示中に目標セルを再クリックすると目標設定をキャンセルする', async () => {
  const { click, result } = renderListener()
  const { waypointFlow } = result.current

  act(() => {
    waypointFlow.getState().propose({ q: 2, r: 3 })
  })
  await click({ q: 2, r: 3 })

  expect(waypointFlow.getState().flowState).toBe('idle')
  expect(waypointFlow.getState().objectiveCell).toBeUndefined()
})

test('EN 切れでも目標セルの再クリックでキャンセルできる', async () => {
  const { click, result } = renderListener()
  const { energy, waypointFlow } = result.current
  const { max } = energy.getState().getEnergyInfo(PLAYER_ACTOR_ID)

  act(() => {
    waypointFlow.getState().propose({ q: 2, r: 3 })
    energy.getState().consume(PLAYER_ACTOR_ID, max)
  })
  await click({ q: 2, r: 3 })

  expect(waypointFlow.getState().flowState).toBe('idle')
})

test('EN 切れで提示を拒否されると拒否を通知する', async () => {
  const { click, onActionRejected, result } = renderListener()
  const { energy, waypointFlow } = result.current
  const { max } = energy.getState().getEnergyInfo(PLAYER_ACTOR_ID)

  act(() => {
    energy.getState().consume(PLAYER_ACTOR_ID, max)
  })
  await click({ q: 2, r: 0 })

  expect(onActionRejected).toHaveBeenCalledTimes(1)
  expect(waypointFlow.getState().flowState).toBe('idle')
})

test('提示を許可されれば拒否を通知せず経路を提示する', async () => {
  const { click, onActionRejected, result } = renderListener()

  await click({ q: 2, r: 0 })

  expect(onActionRejected).not.toHaveBeenCalled()
  expect(result.current.waypointFlow.getState().flowState).toBe('proposing')
})
