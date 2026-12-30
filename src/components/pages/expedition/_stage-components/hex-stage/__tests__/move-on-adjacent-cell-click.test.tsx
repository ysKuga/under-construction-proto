import { act, renderHook } from '@testing-library/react'
import { PropsWithChildren } from 'react'

import {
  ActorsStoreProvider,
  useActorsStoreApi,
} from '@/components/pages/expedition/_stores/actors'

import { MoveOnAdjacentCellClick } from '../_components/move-on-adjacent-cell-click'
import {
  HexStageEventProvider,
  useHexStageEventDispatcher,
  useHexStageEventListener,
} from '../_events'
import { HexCell } from '../_lib/hex'
import { PLAYER_ACTOR_ID } from '../constants'

vi.unmock('zustand')

/** player を (1,1) に置き、`MoveOnAdjacentCellClick` を付ける */
const Wrapper = (props: PropsWithChildren) => (
  <ActorsStoreProvider initialActors={{ [PLAYER_ACTOR_ID]: { q: 1, r: 1 } }}>
    <HexStageEventProvider>
      <MoveOnAdjacentCellClick />
      {props.children}
    </HexStageEventProvider>
  </ActorsStoreProvider>
)

/** クリック・位置の取得・移動の開始の通知を用意する */
const setup = () => {
  /** 移動の開始の通知 */
  const onMoveStart = vi.fn<() => void>()
  const { result } = renderHook(
    () => {
      useHexStageEventListener('HexStage-move-start', onMoveStart)

      return {
        actorsStoreApi: useActorsStoreApi(),
        dispatcher: useHexStageEventDispatcher(),
      }
    },
    { wrapper: Wrapper },
  )

  /** セルをクリックする */
  const click = (cell: HexCell) =>
    act(async () => {
      await result.current.dispatcher['HexStage-cell-click']({ cell })
    })
  /** player の位置 */
  const getCell = () =>
    result.current.actorsStoreApi.getState().actors[PLAYER_ACTOR_ID].cell

  return { click, getCell, onMoveStart }
}

describe('MoveOnAdjacentCellClick', () => {
  it('隣接セルのクリックで移動し、移動の開始を知らせる', async () => {
    const { click, getCell, onMoveStart } = setup()

    await click({ q: 1, r: 2 })

    expect(getCell()).toEqual({ q: 1, r: 2 })
    expect(onMoveStart).toHaveBeenCalledTimes(1)
  })

  it.each<{ cell: HexCell; name: string }>([
    { cell: { q: 1, r: 1 }, name: '現在セル' },
    { cell: { q: 1, r: 3 }, name: '隣接しないセル' },
  ])('$name のクリックでは移動しない', async ({ cell }) => {
    const { click, getCell, onMoveStart } = setup()

    await click(cell)

    expect(getCell()).toEqual({ q: 1, r: 1 })
    expect(onMoveStart).not.toHaveBeenCalled()
  })
})
