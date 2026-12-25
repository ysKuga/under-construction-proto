import { HexCell } from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'
import { ActorsStore } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors/types'
import { Actor } from '@/types/theater/actor'

import { StageLayout } from '../../_contexts/stage-layout/types'
import { EnergyStore } from '../../_stores/energy/types'
import { GamePhaseStore } from '../../_stores/game-phase/types'

/** 1 マスの移動のアクションの中身 */
export type MoveAction = {
  /** 移動先のセル */
  cell: HexCell
  /** 経路の最後のマスか（経路の一部でない移動では省略） */
  isPathEnd?: boolean
  /** アクションの種類 */
  kind: 'move'
}

/** 進入の判定で読む状況 */
export type MoveSituation = {
  /** actor の位置の store */
  actorsStore: ActorsStore
  /** EN の store */
  energyStore: EnergyStore
  /** ゲームのフェーズの store */
  gamePhaseStore: GamePhaseStore
  /** 盤面配置 */
  stageLayout: Pick<StageLayout, 'obstacles' | 'oneWays'>
}

/** 進入した後の処理（EN の消費・アイテムの携行等） */
export type OnEntered = (actorId: Actor['id'], cell: HexCell) => void

/** 移動が止まった時の処理（経路の途中のマスでは呼ばない） */
export type OnStopped = (actorId: Actor['id']) => void

/**
 * 経路に沿った移動が終わった時の処理
 *
 * - 途中で止まった場合、進入できなかったセルを渡す
 */
export type OnPathEnded = (actorId: Actor['id'], blockedCell?: HexCell) => void
