import { useMemo } from 'react'

import { useActorsStoreApi } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors'
import { useEnergyStoreApi } from '@/components/pages/expedition/_stores/energy'

import { useStageLayout } from '../../../../../_contexts/stage-layout'
import { MoveSituation } from '../../../../../_outcomes/move/types'
import { useGamePhaseStoreApi } from '../../../../../_stores/game-phase'

/** 移動の進入の判定で読む状況（各 store と盤面配置）を返す */
export const useMoveSituation = (): MoveSituation => {
  const actorsStoreApi = useActorsStoreApi()
  const energyStoreApi = useEnergyStoreApi()
  const gamePhaseStoreApi = useGamePhaseStoreApi()
  const stageLayout = useStageLayout()

  return useMemo(
    () => ({
      actorsStore: actorsStoreApi,
      energyStore: energyStoreApi,
      gamePhaseStore: gamePhaseStoreApi,
      stageLayout,
    }),
    [actorsStoreApi, energyStoreApi, gamePhaseStoreApi, stageLayout],
  )
}
