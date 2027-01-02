import { act, renderHook } from '@testing-library/react'

import { useEnergyStoreApi } from '@/components/pages/expedition/_stores/energy'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { ItemInstance } from '../../../_stores/items/types'
import { ExpeditionProviders } from '../../../index.providers'
import { useExpeditionEventDispatcher } from '../../_hooks/use-expedition-event-dispatcher'

vi.unmock('zustand')

const CHARGE_ITEM: ItemInstance = {
  amount: 3,
  cell: { q: 1, r: 1 },
  id: 'item-1',
  kind: 'energy-charge',
}

test('charge-energy で使用されたアイテムの amount 分 EN を補給する', async () => {
  const { result } = renderHook(
    () => ({
      dispatcher: useExpeditionEventDispatcher(),
      energy: useEnergyStoreApi(),
    }),
    { wrapper: ExpeditionProviders },
  )
  const { dispatcher, energy } = result.current
  const { max } = energy.getState().getEnergyInfo(PLAYER_ACTOR_ID)
  act(() => {
    energy.getState().consume(PLAYER_ACTOR_ID, max)
  })

  await act(async () => {
    await dispatcher['Expedition-item-used']({
      item: CHARGE_ITEM,
      usage: 'charge-energy',
    })
  })

  expect(energy.getState().getEnergyInfo(PLAYER_ACTOR_ID).current).toBe(3)
})
