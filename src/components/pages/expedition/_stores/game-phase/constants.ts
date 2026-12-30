import { GamePhase, PhasePermissions } from './types'

/**
 * フェーズごとに許可する操作・演出
 *
 * - フェーズを追加したら行を足す。各所の判定は変えない
 * - `starting` は開始時の演出中。操作を受け付けない
 *   - EN 切れ演出は許可する。開始時の演出の後に順番に進むため
 * - `clearing`・`cleared` は終了状態。操作を受け付けず、ゴール以外の演出を出さない
 */
export const PHASE_PERMISSIONS = {
  clearing: {
    enterCell: false,
    operateStage: false,
    performEnergyOut: false,
    showBubbles: false,
    warnEnergyShortage: false,
  },
  cleared: {
    enterCell: false,
    operateStage: false,
    performEnergyOut: false,
    showBubbles: false,
    warnEnergyShortage: false,
  },
  playing: {
    enterCell: true,
    operateStage: true,
    performEnergyOut: true,
    showBubbles: true,
    warnEnergyShortage: true,
  },
  starting: {
    enterCell: false,
    operateStage: false,
    performEnergyOut: true,
    showBubbles: false,
    warnEnergyShortage: false,
  },
} as const satisfies Record<GamePhase, PhasePermissions>
