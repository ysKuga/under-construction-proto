import { act, renderHook } from '@testing-library/react'

import { usePlayerActivityStoreApi } from '../../../_stores/player-activity'
import { ExpeditionProviders } from '../../../index.providers'
import { useExpeditionEventDispatcher } from '../../_hooks/use-expedition-event-dispatcher'

vi.unmock('zustand')

const renderGuard = () =>
  renderHook(
    () => ({
      dispatcher: useExpeditionEventDispatcher(),
      playerActivity: usePlayerActivityStoreApi(),
    }),
    { wrapper: ExpeditionProviders },
  )

test('停止中なら経路の提示・実行を許可する', async () => {
  const { result } = renderGuard()
  const { dispatcher } = result.current

  await expect(
    dispatcher['Expedition-propose-path']({ cell: { q: 2, r: 0 } }),
  ).resolves.toBe(true)
  await expect(
    dispatcher['Expedition-execute-path']({ path: [{ q: 1, r: 0 }] }),
  ).resolves.toBe(true)
})

test('EN スポットで補給中なら経路の提示・実行を拒否する', async () => {
  const { result } = renderGuard()
  const { dispatcher, playerActivity } = result.current
  act(() => {
    playerActivity.getState().setActivity('charging')
  })

  await expect(
    dispatcher['Expedition-propose-path']({ cell: { q: 2, r: 0 } }),
  ).resolves.toBe(false)
  await expect(
    dispatcher['Expedition-execute-path']({ path: [{ q: 1, r: 0 }] }),
  ).resolves.toBe(false)
})
