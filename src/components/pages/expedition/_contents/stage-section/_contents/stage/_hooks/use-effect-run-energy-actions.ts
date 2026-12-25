import { useEffect } from 'react'

import { runEnergyActions } from '../../../../../_actions/energy-out'
import { EnergySituation } from '../../../../../_actions/energy-out/types'
import { useGameClockStoreApi } from '../../../../../_stores/game-clock'
import { useTimelineStoreApi } from '../../../../../_stores/timeline'

/**
 * EN 切れ・復帰を GM の企図で進める（`runEnergyActions` をマウント中だけ動かす）
 *
 * @param situation 判定で読む状況
 */
export const useEffectRunEnergyActions = (situation: EnergySituation): void => {
  const gameClockStoreApi = useGameClockStoreApi()
  const timelineStoreApi = useTimelineStoreApi()

  // EN・actor の変化の見張りと結果の処理の登録を始め、unmount で止める
  useEffect(
    () => runEnergyActions(situation, gameClockStoreApi, timelineStoreApi),
    [gameClockStoreApi, situation, timelineStoreApi],
  )
}
