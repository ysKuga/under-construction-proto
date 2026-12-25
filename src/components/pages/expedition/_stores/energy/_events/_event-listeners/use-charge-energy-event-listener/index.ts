import { useEnergyStoreApi } from '../../../_contexts/store-context'
import { useEnergyEventListener } from '../../_hooks/use-energy-event-listener'

/** Energy-charge イベントを購読し、EN を補給する */
export const useChargeEnergyEventListener = () => {
  const energy = useEnergyStoreApi()

  useEnergyEventListener('Energy-charge', (event) => {
    const { actorId, amount } = event.detail

    energy.getState().charge(actorId, amount)
  })
}
