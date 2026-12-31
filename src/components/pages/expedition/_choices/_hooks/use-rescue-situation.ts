import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { useActorsStore } from '@/components/pages/expedition/_stores/actors'
import { useEnergyStore } from '@/components/pages/expedition/_stores/energy'

import { getItemUsages } from '../../_lib/item-usage'
import { useCarriedItemStore } from '../../_stores/carried-items'
import { useGamePhaseStore } from '../../_stores/game-phase'
import { ItemInstance } from '../../_stores/items/types'
import { usePlayerActivityStore } from '../../_stores/player-activity'

/** `useRescueSituation` の戻り値 */
type UseRescueSituationReturn = {
  /** 救助が要るか */
  isRescuable: boolean
  /** 救助に使える手持ちのアイテムの種類。なければ `undefined` */
  rescueItemKind: ItemInstance['kind'] | undefined
}

/**
 * EN 補給に使えるアイテムか
 *
 * @param item 調べるアイテム
 */
export const canChargeEnergy = (item: ItemInstance): boolean =>
  getItemUsages(item).includes('charge-energy')

/**
 * EN 切れで救助が要るかと、救助に使える手持ちを返す
 *
 * - 救助が要る: 盤面を操作できるフェーズ（`operateStage`）で、player が EN 切れの予防姿勢をとっていて EN が 0、\
 *   かつ EN スポットで補給中でない
 *   - 今のアクションを見て、演出の開始と同時に要るとみなす
 *   - 残量も見て、EN が戻ったらすぐ外す。予防姿勢へ移る途中は、EN が戻っても今のアクションが残るため
 */
export const useRescueSituation = (): UseRescueSituationReturn => {
  /** 盤面を操作できるフェーズか */
  const operateStageAllowed = useGamePhaseStore((state) =>
    state.allows('operateStage'),
  )
  /** player が EN スポットで補給中か */
  const charging = usePlayerActivityStore(
    (state) => state.activity === 'charging',
  )
  /** player が EN 切れの予防姿勢をとっているか */
  const isEnergyOut = useActorsStore(
    (state) => state.actors[PLAYER_ACTOR_ID].currentAction === 'energy-out',
  )
  /** player の EN が切れているか */
  const isEnergyEmpty = useEnergyStore(
    (state) => state.getEnergyInfo(PLAYER_ACTOR_ID).current <= 0,
  )
  /** 救助に使える手持ちのアイテムの種類。なければ `undefined` */
  const rescueItemKind = useCarriedItemStore(
    (state) => state.carriedItems.find(canChargeEnergy)?.kind,
  )

  return {
    isRescuable:
      operateStageAllowed && isEnergyOut && isEnergyEmpty && !charging,
    rescueItemKind,
  }
}
