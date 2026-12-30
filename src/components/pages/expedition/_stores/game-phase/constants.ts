// types.ts が GAME_PHASES から型を作るため、実行時の循環を避けて型のみ import する
import type { GamePhase, PhasePermissions } from './types'

/**
 * ゴールへ到達済みのフェーズの一覧（進む順）
 *
 * - `clearing`: ゴール判定済み（セル進入時）。bot がゴールセルの中心へ移動中
 * - `cleared`: bot がゴールセルの中心へ到着した。リセットまで続く
 */
export const GOAL_REACHED_PHASES = ['clearing', 'cleared'] as const

/**
 * ゲームのフェーズの一覧（進む順）
 *
 * - `GamePhase` はここから導出する
 * - `starting`: ゲームの開始時の演出中。操作を受け付けない
 * - `playing`: 操作を受け付ける。選択・アクションのどちらの最中かは player の行為（player-activity store）で見る
 * - 以降は `GOAL_REACHED_PHASES`
 */
export const GAME_PHASES = [
  'starting',
  'playing',
  ...GOAL_REACHED_PHASES,
] as const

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
