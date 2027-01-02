import { act, renderHook } from '@testing-library/react'

import { useEnergyStoreApi } from '@/components/pages/expedition/_stores/energy'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { ExpeditionProviders } from '../../../index.providers'
import { useExpeditionEventDispatcher } from '../../_hooks/use-expedition-event-dispatcher'

vi.unmock('zustand')

const renderGuard = () =>
  renderHook(
    () => ({
      dispatcher: useExpeditionEventDispatcher(),
      energy: useEnergyStoreApi(),
    }),
    { wrapper: ExpeditionProviders },
  )

test('EN が残っていれば経路の提示・実行を許可する', async () => {
  const { result } = renderGuard()
  const { dispatcher } = result.current

  await expect(
    dispatcher['Expedition-propose-path']({ cell: { q: 2, r: 0 } }),
  ).resolves.toBe(true)
  await expect(
    dispatcher['Expedition-execute-path']({ path: [{ q: 1, r: 0 }] }),
  ).resolves.toBe(true)
})

test('EN 切れなら経路の提示・実行を拒否する', async () => {
  const { result } = renderGuard()
  const { dispatcher, energy } = result.current
  const { max } = energy.getState().getEnergyInfo(PLAYER_ACTOR_ID)
  act(() => {
    energy.getState().consume(PLAYER_ACTOR_ID, max)
  })

  await expect(
    dispatcher['Expedition-propose-path']({ cell: { q: 2, r: 0 } }),
  ).resolves.toBe(false)
  await expect(
    dispatcher['Expedition-execute-path']({ path: [{ q: 1, r: 0 }] }),
  ).resolves.toBe(false)
})
