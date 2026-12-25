import { EnergyActionKind } from './types'

/** EN 切れに関わるアクションの種類の一覧 */
export const ENERGY_ACTION_KINDS: EnergyActionKind[] = [
  'energy-out',
  'energy-recover',
]

/** EN 切れの演出（予防姿勢）を始めるまでの間（ms、停止箇所でのタメ） */
export const ENERGY_OUT_PRE_ACTION_MS = 300

/**
 * 演出の所要時間（ms）
 *
 * - box-bot の `energyOut` の所要時間（`ENERGY_OUT_DUR`・`ENERGY_OUT_RECOVER_DUR`）と揃える
 */
export const ENERGY_ACTION_DURATION_MS = {
  'energy-out': 350,
  'energy-recover': 500,
} as const satisfies Record<EnergyActionKind, number>
