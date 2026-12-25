import { ActorsStore } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors/types'

import { EnergyStore } from '../../_stores/energy/types'
import { GamePhaseStore } from '../../_stores/game-phase/types'

/** EN 切れに関わるアクションの種類 */
export type EnergyActionKind =
  /** EN 切れ（予防姿勢をとる） */
  | 'energy-out'
  /** 復帰（予防姿勢を解く） */
  | 'energy-recover'

/** EN 切れ・復帰の判定で読む状況 */
export type EnergySituation = {
  /** actor の今のアクションの store */
  actorsStore: ActorsStore
  /** EN の store */
  energyStore: EnergyStore
  /** ゲームのフェーズの store */
  gamePhaseStore: GamePhaseStore
}
