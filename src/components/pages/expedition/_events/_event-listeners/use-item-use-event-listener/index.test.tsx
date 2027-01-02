import { act, renderHook } from '@testing-library/react'

import { ItemUsage } from '../../../_lib/item-usage'
import { useCarriedItemStoreApi } from '../../../_stores/carried-items'
import { ItemInstance } from '../../../_stores/items/types'
import { useMoveHistoryStoreApi } from '../../../_stores/move-history'
import { ExpeditionProviders } from '../../../index.providers'
import { useExpeditionEventDispatcher } from '../../_hooks/use-expedition-event-dispatcher'
import { useExpeditionEventTarget } from '../../index.contexts'

vi.unmock('zustand')

const CHARGE_ITEM: ItemInstance = {
  amount: 3,
  cell: { q: 1, r: 1 },
  id: 'item-1',
  kind: 'energy-charge',
}

/**
 * EN 補給アイテムを1つ携行した状態で描画する
 *
 * - `onItemUsed`: `Expedition-item-used` の detail を受け取る spy
 */
const renderListener = () => {
  const rendered = renderHook(
    () => ({
      carriedItems: useCarriedItemStoreApi(),
      dispatcher: useExpeditionEventDispatcher(),
      eventTarget: useExpeditionEventTarget(),
      moveHistory: useMoveHistoryStoreApi(),
    }),
    { wrapper: ExpeditionProviders },
  )
  const { carriedItems, eventTarget } = rendered.result.current
  act(() => {
    carriedItems.getState().pickUp(CHARGE_ITEM)
  })
  const onItemUsed = vi.fn<(detail: unknown) => void>()
  eventTarget.addEventListener('Expedition-item-used', (event) =>
    onItemUsed((event as CustomEvent).detail),
  )

  return { ...rendered, onItemUsed }
}

test('受理すると携行から取り除き、使用を通知・記録する', async () => {
  const { onItemUsed, result } = renderListener()
  const { carriedItems, dispatcher, moveHistory } = result.current

  await act(async () => {
    await expect(
      dispatcher['Expedition-use-item']({
        itemId: CHARGE_ITEM.id,
        usage: 'charge-energy',
      }),
    ).resolves.toBe(true)
  })
  expect(carriedItems.getState().carriedItems).toEqual([])
  expect(onItemUsed).toHaveBeenCalledWith({
    item: CHARGE_ITEM,
    usage: 'charge-energy',
  })
  expect(moveHistory.getState().entries).toEqual([
    { itemKind: 'energy-charge', kind: 'use-item' },
  ])
})

test('携行していないアイテムは使用を拒否し、記録しない', async () => {
  const { onItemUsed, result } = renderListener()
  const { carriedItems, dispatcher, moveHistory } = result.current

  await expect(
    dispatcher['Expedition-use-item']({
      itemId: 'unknown',
      usage: 'charge-energy',
    }),
  ).resolves.toBe(false)
  expect(carriedItems.getState().carriedItems).toEqual([CHARGE_ITEM])
  expect(onItemUsed).not.toHaveBeenCalled()
  expect(moveHistory.getState().entries).toEqual([])
})

test('許可されていない使用方法は拒否し、アイテムを残す', async () => {
  const { onItemUsed, result } = renderListener()
  const { carriedItems, dispatcher } = result.current

  await expect(
    dispatcher['Expedition-use-item']({
      itemId: CHARGE_ITEM.id,
      // ホワイトリスト外の使用方法（型上は存在しないため cast する）
      usage: 'throw' as ItemUsage,
    }),
  ).resolves.toBe(false)
  expect(carriedItems.getState().carriedItems).toEqual([CHARGE_ITEM])
  expect(onItemUsed).not.toHaveBeenCalled()
})
